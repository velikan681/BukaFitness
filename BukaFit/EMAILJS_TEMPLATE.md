# EmailJS Template

Use one template for both site forms.

## Subject

```text
{{site_name}} | {{form_type}} | {{client_name}}
```

## Plain Text Message

```text
Новая заявка с сайта {{site_name}}

Тип формы: {{form_type}}
Имя клиента: {{client_name}}
Телефон: {{client_phone}}
Email: {{client_email}}
Цель: {{client_goal}}
Предпочтительное время: {{preferred_time}}
Сообщение: {{client_message}}
Город: {{city}}
Отправлено: {{submitted_at}}
Страница: {{page_url}}
```

## HTML Message

```html
<div style="margin:0;padding:24px;background:#0b1017;font-family:Arial,sans-serif;color:#f3f6fb;">
  <div style="max-width:640px;margin:0 auto;background:#101824;border:1px solid rgba(255,255,255,0.08);border-radius:20px;overflow:hidden;">
    <div style="padding:24px 28px;background:linear-gradient(135deg,#f96831,#d6ff3f);color:#09100f;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">{{site_name}}</div>
      <h1 style="margin:10px 0 0;font-size:28px;line-height:1.2;">Новая заявка</h1>
    </div>

    <div style="padding:28px;">
      <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#c7d0dc;">
        Получена новая заявка с сайта <strong style="color:#ffffff;">{{site_name}}</strong>.
      </p>

      <table style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Тип формы</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{form_type}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Имя</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{client_name}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Телефон</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{client_phone}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Email</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{client_email}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Цель</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{client_goal}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Время</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{preferred_time}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Город</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{city}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#8f9bad;">Отправлено</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#ffffff;">{{submitted_at}}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;color:#8f9bad;">Страница</td>
          <td style="padding:10px 0;color:#ffffff;">{{page_url}}</td>
        </tr>
      </table>

      <div style="margin-top:22px;padding:18px 20px;border-radius:16px;background:rgba(255,255,255,0.04);">
        <div style="margin:0 0 8px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#d6ff3f;">Сообщение клиента</div>
        <div style="margin:0;font-size:15px;line-height:1.7;color:#f3f6fb;">{{client_message}}</div>
      </div>
    </div>
  </div>
</div>
```

## Recommended EmailJS Template Settings

Use these values in your EmailJS template settings if available:

```text
From Name: {{site_name}}
Reply To: {{reply_to}}
```

## Variables Sent By The Site

```text
{{site_name}}
{{city}}
{{form_type}}
{{client_name}}
{{client_phone}}
{{client_email}}
{{client_goal}}
{{preferred_time}}
{{client_message}}
{{submitted_at}}
{{page_url}}
{{reply_to}}
```
