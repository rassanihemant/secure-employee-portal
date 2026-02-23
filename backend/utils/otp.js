import crypto from "crypto";

export const generateOTP = () => {
  const bytes = crypto.randomBytes(4);
  const num = bytes.readUInt32BE(0) % 1000000;
  return num.toString().padStart(6, "0");
};

export const maskEmail = (email) => {
  if (!email) return "";
  const [local, domain] = email.split("@");
  const masked =
    local.length <= 2
      ? local[0] + "*"
      : local[0] + "*".repeat(local.length - 2) + local[local.length - 1];
  return `${masked}@${domain}`;
};

export const maskPhone = (phone) => {
  if (!phone) return "";
  return phone.replace(/(\d{2})\d+(\d{2})/, "$1****$2");
};

export const maskCNIC = (cnic) => {
  if (!cnic) return "";
  return cnic.replace(/(\d{5})-(\d{7})-(\d)/, "*****-*******-$3");
};
