import nodemailer from "nodemailer";
import dotenv from "dotenv";
import https from "https";
import http from "http";
dotenv.config();

// Fetch a remote URL and return base64 string + mime type
const fetchImageAsBase64 = (url) =>
  new Promise((resolve) => {
    if (!url) return resolve(null);

    // Already a data URI — extract base64 directly
    if (url.startsWith("data:")) {
      const match = url.match(/^data:(image\/\w+);base64,(.+)$/);
      if (match) return resolve({ mime: match[1], base64: match[2] });
      return resolve(null);
    }

    const client = url.startsWith("https") ? https : http;
    client
      .get(url, (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          const mime = res.headers["content-type"] || "image/png";
          resolve({ mime, base64: buf.toString("base64") });
        });
        res.on("error", () => resolve(null));
      })
      .on("error", () => resolve(null));
  });

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (to, otp, employeeName, companyName) => {
  const mailOptions = {
    from: `"${companyName} HR Portal" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Your OTP Code - ${companyName} Employee Portal`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
          .container { max-width: 500px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
          .header { background: #1a56db; padding: 30px; text-align: center; color: white; }
          .header h1 { margin: 0; font-size: 22px; }
          .body { padding: 30px; }
          .otp-box { background: #f0f4ff; border: 2px dashed #1a56db; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
          .otp-code { font-size: 42px; font-weight: bold; color: #1a56db; letter-spacing: 8px; }
          .footer { background: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666; }
          .warning { color: #e53e3e; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Employee Card Verification</h1>
            <p style="margin:5px 0 0">${companyName}</p>
          </div>
          <div class="body">
            <p>Hello <strong>${employeeName}</strong>,</p>
            <p>Someone is requesting to view your employee card. Use the OTP below to verify access:</p>
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
              <p style="margin:8px 0 0; color:#666; font-size:13px">Valid for <strong>5 minutes</strong></p>
            </div>
            <p class="warning">⚠️ If you did not request this, please ignore this email and contact HR immediately.</p>
            <p>This OTP can only be used once.</p>
          </div>
          <div class="footer">
            <p>This is an automated message from ${companyName} HR Portal.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
};

export const sendCardEmail = async ({
  to,
  firstName,
  lastName,
  employeeId,
  jobTitle,
  department,
  bloodGroup,
  profilePicture,
  joiningDate,
  cnic,
  qrCode,
  company,
}) => {
  const themeColor = company?.themeColor || "#1a3a6b";
  const accentColor = company?.accentColor || "#c9a84c";
  const companyName = company?.name || "Company";
  const companyLogo = company?.logo || "";

  const joinYear = joiningDate
    ? new Date(joiningDate).getFullYear()
    : new Date().getFullYear();
  const expYear = joinYear + 3;
  const joiningFmt = joiningDate
    ? new Date(joiningDate).toLocaleDateString("en-GB")
    : "\u2014";
  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`;

  // ── Fetch / encode all images ──────────────────────────────────────────────
  const [photoData, qrData, logoData] = await Promise.all([
    fetchImageAsBase64(profilePicture),
    fetchImageAsBase64(qrCode),
    fetchImageAsBase64(companyLogo),
  ]);

  const attachments = [];

  // Profile photo CID
  let photoCid = null;
  if (photoData) {
    photoCid = "photo@card";
    attachments.push({
      filename: "photo.png",
      content: photoData.base64,
      encoding: "base64",
      cid: photoCid,
    });
  }

  // QR code CID (used twice — front and back)
  let qrCid = null;
  if (qrData) {
    qrCid = "qr@card";
    attachments.push({
      filename: "qr.png",
      content: qrData.base64,
      encoding: "base64",
      cid: qrCid,
    });
  }

  // Company logo CID
  let logoCid = null;
  if (logoData) {
    logoCid = "logo@card";
    attachments.push({
      filename: "logo.png",
      content: logoData.base64,
      encoding: "base64",
      cid: logoCid,
    });
  }

  // ── Build HTML snippets ────────────────────────────────────────────────────
  const photoCell = photoCid
    ? `<img src="cid:${photoCid}" width="80" height="100"
            style="display:block;width:80px;height:100px;object-fit:cover;
                   border-radius:8px;border:2px solid ${accentColor};" alt="Photo" />`
    : `<div style="width:80px;height:100px;border-radius:8px;border:2px solid ${accentColor};
                   background:rgba(255,255,255,0.15);text-align:center;vertical-align:middle;
                   font-size:28px;font-weight:800;color:${accentColor};line-height:100px;
                   font-family:Arial,sans-serif;">${initials}</div>`;

  const logoCell = logoCid
    ? `<img src="cid:${logoCid}" height="32"
            style="display:block;height:32px;max-width:80px;object-fit:contain;
                   background:#ffffff;border-radius:4px;padding:3px 6px;margin-bottom:4px;" alt="${companyName}" />`
    : `<span style="font-size:22px;">&#127963;</span>`;

  const bloodBadge = bloodGroup
    ? `<div style="margin-top:5px;background:#dc2626;color:#ffffff;font-size:9px;font-weight:800;
                   border-radius:3px;padding:2px 5px;text-align:center;font-family:Arial,sans-serif;">
         &#129656; ${bloodGroup}
       </div>`
    : "";

  // const qrFront = qrCid
  //   ? `<td align="right" valign="top" style="padding-left:10px;width:86px;">
  //        <table border="0" cellpadding="0" cellspacing="0">
  //          <tr>
  //            <td style="background:#ffffff;padding:5px;border-radius:6px;border:2px solid ${themeColor};">
  //              <img src="cid:${qrCid}" width="64" height="64"
  //                   style="display:block;width:64px;height:64px;" alt="QR" />
  //              <p style="margin:3px 0 0 0;font-size:6px;color:#94a3b8;text-align:center;
  //                         font-weight:700;text-transform:uppercase;font-family:Arial,sans-serif;">
  //                Scan to Verify
  //              </p>
  //            </td>
  //          </tr>
  //        </table>
  //      </td>`
  //   : "";

  const qrBack = qrCid
    ? `<td valign="top" align="right" style="padding-left:12px;width:90px;">
         <table border="0" cellpadding="0" cellspacing="0">
           <tr>
             <td style="background:#ffffff;padding:5px;border-radius:6px;border:2px solid ${themeColor};">
               <img src="cid:${qrCid}" width="70" height="70"
                    style="display:block;width:70px;height:70px;" alt="QR" />
               <p style="margin:3px 0 0 0;font-size:6px;color:#94a3b8;text-align:center;
                          font-weight:700;text-transform:uppercase;font-family:Arial,sans-serif;">
                 Scan to Verify
               </p>
             </td>
           </tr>
         </table>
       </td>`
    : "";

  // ── Full HTML ──────────────────────────────────────────────────────────────
  const html = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN"
  "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Employee ID Card</title>
</head>
<body style="margin:0;padding:0;background-color:#dde3ed;font-family:Arial,Helvetica,sans-serif;">

<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#dde3ed;">
 <tr><td align="center" style="padding:36px 16px;">
  <table border="0" cellpadding="0" cellspacing="0" width="520" style="max-width:520px;">

   <!-- INTRO -->
   <tr>
    <td style="background:#ffffff;border-radius:10px 10px 0 0;padding:22px 28px 18px;">
     <p style="margin:0 0 6px 0;font-size:15px;color:#0f172a;font-family:Arial,sans-serif;">
       Hello <strong>${firstName} ${lastName}</strong>,
     </p>
     <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;font-family:Arial,sans-serif;">
       Your official digital employee ID card from <strong>${companyName}</strong> is shown below.
     </p>
    </td>
   </tr>
   <tr><td style="height:2px;background:#e2e8f0;font-size:1px;line-height:1px;">&nbsp;</td></tr>

   <!-- ════ FRONT ════ -->
   <tr>
    <td style="background:${themeColor};">
     <!-- Gold strip -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%">
      <tr><td style="height:5px;background:${accentColor};font-size:1px;line-height:1px;">&nbsp;</td></tr>
     </table>

     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding:14px 18px 10px;">
      <!-- Header: logo + valid thru -->
      <tr>
       <td valign="middle">
         ${logoCell}
         <p style="margin:0 0 1px 0;font-size:13px;font-weight:800;color:#ffffff;font-family:Arial,sans-serif;">${companyName}</p>
         <p style="margin:0;font-size:7px;font-weight:700;color:${accentColor};text-transform:uppercase;letter-spacing:1.2px;font-family:Arial,sans-serif;">Official Employee ID Card</p>
       </td>
       <td align="right" valign="top">
         <p style="margin:0;font-size:7px;color:rgba(255,255,255,0.45);text-transform:uppercase;letter-spacing:1px;font-family:Arial,sans-serif;">Valid Thru</p>
         <p style="margin:2px 0 0 0;font-size:13px;font-weight:800;color:${accentColor};font-family:'Courier New',monospace;">${String(joinYear).slice(2)}/${String(expYear).slice(2)}</p>
       </td>
      </tr>
     </table>

     <!-- Divider -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding:0 18px;">
      <tr><td style="border-top:1px solid rgba(201,168,76,0.3);font-size:1px;line-height:1px;">&nbsp;</td></tr>
     </table>

     <!-- Photo + Info + QR -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding:12px 18px 14px;">
      <tr>
       <!-- Photo -->
       <td valign="top" style="padding-right:14px;width:92px;">
         ${photoCell}
         ${bloodBadge}
       </td>
       <!-- Info -->
       <td valign="top">
         <p style="margin:0 0 2px 0;font-size:15px;font-weight:800;color:#ffffff;font-family:Arial,sans-serif;line-height:1.2;">${firstName} ${lastName}</p>
         <p style="margin:0 0 10px 0;font-size:9px;font-weight:600;color:${accentColor};text-transform:uppercase;letter-spacing:0.8px;font-family:Arial,sans-serif;">${jobTitle}</p>

         <p style="margin:0;font-size:7px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;font-weight:700;font-family:Arial,sans-serif;">Employee ID</p>
         <p style="margin:1px 0 7px 0;font-size:10px;font-weight:700;color:rgba(255,255,255,0.92);font-family:'Courier New',monospace;">${employeeId}</p>

         <p style="margin:0;font-size:7px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;font-weight:700;font-family:Arial,sans-serif;">Department</p>
         <p style="margin:1px 0 7px 0;font-size:10px;font-weight:600;color:rgba(255,255,255,0.92);font-family:Arial,sans-serif;">${department}</p>

         <p style="margin:0;font-size:7px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;font-weight:700;font-family:Arial,sans-serif;">Joining Date</p>
         <p style="margin:1px 0 7px 0;font-size:10px;font-weight:600;color:rgba(255,255,255,0.92);font-family:Arial,sans-serif;">${joiningFmt}</p>

         ${
           cnic
             ? `<p style="margin:0;font-size:7px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;font-weight:700;font-family:Arial,sans-serif;">CNIC</p>
         <p style="margin:1px 0 0 0;font-size:10px;font-weight:600;color:rgba(255,255,255,0.92);font-family:'Courier New',monospace;">${cnic}</p>`
             : ""
         }
       </td>
       <!-- QR front -->
      
      </tr>
     </table>

     <!-- Card footer bar -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background:rgba(0,0,0,0.22);">
      <tr>
       <td style="padding:7px 18px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%">
         <tr>
          <td><span style="font-family:'Courier New',monospace;font-size:7px;color:rgba(255,255,255,0.32);letter-spacing:2px;">${employeeId} &middot; ${companyName.toUpperCase()}</span></td>
          <td align="right"><span style="font-size:7px;color:rgba(255,255,255,0.28);text-transform:uppercase;letter-spacing:1px;font-family:Arial,sans-serif;">Authorized Personnel Only</span></td>
         </tr>
        </table>
       </td>
      </tr>
     </table>
    </td>
   </tr>

   <!-- ════ BACK ════ -->
   <tr>
    <td style="background:#f1f5f9;">
     <!-- Gold strip -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%">
      <tr><td style="height:4px;background:${accentColor};font-size:1px;line-height:1px;">&nbsp;</td></tr>
     </table>
     <!-- Mag strip -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%">
      <tr><td style="height:34px;background:#1c1c1c;font-size:1px;line-height:1px;margin:10px 0;">&nbsp;</td></tr>
     </table>

     <!-- Sig + QR back -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding:10px 18px 12px;">
      <tr>
       <td valign="top" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:6px;padding:8px 12px;">
         <p style="margin:0 0 5px 0;font-size:7px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;font-family:Arial,sans-serif;">Authorized Signature</p>
         <p style="margin:0 0 3px 0;font-size:18px;color:${themeColor};font-family:Georgia,'Times New Roman',serif;font-style:italic;border-bottom:1px solid #cbd5e1;padding-bottom:4px;">${firstName} ${lastName}</p>
         <p style="margin:3px 0 0 0;font-size:8px;color:#94a3b8;font-family:Arial,sans-serif;">${jobTitle}</p>
       </td>
       ${qrBack}
      </tr>
     </table>

     <!-- Info notice -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding:0 18px 12px;">
      <tr>
       <td style="background:#eff6ff;border-left:3px solid ${themeColor};border-radius:0 5px 5px 0;padding:9px 12px;">
         <p style="margin:0;font-size:11px;color:#1e40af;line-height:1.6;font-family:Arial,sans-serif;">
           &#x1F512; Scan the QR code above to verify this employee's identity.
           
         </p>
       </td>
      </tr>
     </table>

     <!-- Back footer -->
     <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background:${themeColor};">
      <tr>
       <td style="padding:9px 18px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%">
         <tr>
          <td align="right" valign="top" style="padding-left:14px;white-space:nowrap;">
           <p style="margin:0;font-size:6px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:0.8px;font-family:Arial,sans-serif;">Card No.</p>
           <p style="margin:2px 0 0 0;font-size:9px;color:${accentColor};font-family:'Courier New',monospace;font-weight:700;">${employeeId}</p>
          </td>
         </tr>
        </table>
       </td>
      </tr>
     </table>
    </td>
   </tr>

   <!-- FOOTER -->
   <tr>
    <td style="background:#ffffff;border-radius:0 0 10px 10px;padding:18px 28px;border-top:1px solid #e2e8f0;text-align:center;">
     <p style="margin:0 0 4px 0;font-size:12px;color:#94a3b8;font-family:Arial,sans-serif;">Automated message from <strong>${companyName}</strong> HR Portal. Do not reply.</p>
    </td>
   </tr>

  </table>
 </td></tr>
</table>

</body>
</html>`;

  return transporter.sendMail({
    from: `"${companyName} HR Portal" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Your Employee ID Card — ${companyName}`,
    html,
    attachments,
  });
};

export const verifyTransporter = async () => {
  try {
    await transporter.verify();
    console.log("Email transporter ready");
    return true;
  } catch (err) {
    console.warn("Email not configured:", err.message);
    return false;
  }
};
