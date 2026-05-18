# EmailJS Setup

1. Create an account at `https://www.emailjs.com/`
2. Add your email service and copy:
   - `Public Key`
   - `Service ID`
   - `Template ID`
3. Open [emailjs-config.js](d:\project\фитнес\BukaFit\emailjs-config.js)
4. Replace:
   - `YOUR_PUBLIC_KEY`
   - `YOUR_SERVICE_ID`
   - `YOUR_TEMPLATE_ID`
5. Copy the ready template from [EMAILJS_TEMPLATE.md](d:\project\фитнес\BukaFit\EMAILJS_TEMPLATE.md)

## Notes

- The site sends both forms through one EmailJS template.
- If `emailjs-config.js` still contains placeholders, the site will show a warning toast instead of sending.
- After updating keys, refresh the page with `Ctrl + F5`.
