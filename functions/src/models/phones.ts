export const benPhone = 'whatsapp:+972547275321';
export const adminPhone = 'whatsapp:+972586288454';
export const customerSupportPhone = 'whatsapp:+972532591168';
export const audelia = 'whatsapp:+972586288455';
export const maman = 'whatsapp:+33660847380';
export const newPhone = 'whatsapp:+972586284434';


export function isAdminPhone(phone: string) {
  return phone.trim() === adminPhone.trim();
}

// Phones that get the new MCP tool assistant. Everyone else keeps the regular bot.
export const mcpTestPhones = [adminPhone];

export function isMcpTestPhone(phone: string) {
  const digits = (p: string) => p.replace(/\D/g, '');
  return mcpTestPhones.some((p) => digits(p) === digits(phone));
}