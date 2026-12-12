// Stand-in for nodemailer: the static site has no email (SMTP is never configured here).
export default {
  createTransport() {
    return { sendMail: async () => false };
  },
};
