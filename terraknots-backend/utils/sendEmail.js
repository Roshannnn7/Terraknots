const nodemailer = require('nodemailer');

const escapeHtml = (value = '') =>
    String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const getSmtpConfig = () => {
    const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const user = (process.env.SMTP_USER || process.env.SMTP_EMAIL || '').trim();
    const pass = (process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '').trim();
    return {
        host,
        port: Number.isFinite(port) && port > 0 ? port : 587,
        user,
        pass,
    };
};

const createSmtpTransporter = ({ host, port, user, pass }) =>
    nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        connectionTimeout: 6000,
        greetingTimeout: 6000,
        socketTimeout: 10000,
        auth: { user, pass },
    });

const sendViaBrevo = async ({ fromEmail, fromName, to, subject, html, replyTo }) => {
    const apiKey = (process.env.BREVO_API_KEY || '').trim();
    if (!apiKey) return null;

    const senderEmail = (process.env.BREVO_SENDER_EMAIL || fromEmail).trim();
    const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({
            sender: { name: fromName, email: senderEmail },
            to: recipients,
            subject,
            htmlContent: html,
            ...(replyTo ? { replyTo: { email: replyTo } } : {}),
        }),
        signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`Brevo API error (${response.status}): ${body}`);
    }

    return response.json();
};

const sendViaGmailWebhook = async ({ fromName, to, subject, html, replyTo }) => {
    const webhookUrl = (process.env.GMAIL_WEBHOOK_URL || '').trim();
    if (!webhookUrl) return null;

    const secret = (process.env.GMAIL_WEBHOOK_SECRET || '').trim();
    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...(secret ? { secret } : {}),
            to: Array.isArray(to) ? to.join(',') : to,
            subject,
            html,
            fromName,
            ...(replyTo ? { replyTo } : {}),
        }),
        signal: AbortSignal.timeout(10000),
    });

    const text = await response.text().catch(() => '');
    if (!response.ok) {
        throw new Error(`Gmail webhook error (${response.status}): ${text}`);
    }

    try {
        const parsed = JSON.parse(text);
        if (parsed && parsed.success === false) {
            throw new Error(parsed.error || 'Gmail webhook rejected request');
        }
        return parsed;
    } catch (err) {
        if (err.message.includes('Gmail webhook')) throw err;
        return { ok: true };
    }
};

const sendViaResend = async ({ from, to, subject, html, replyTo }) => {
    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    if (!apiKey) return null;

    const resendFrom = (process.env.RESEND_FROM_EMAIL || from).trim();
    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from: resendFrom,
            to: Array.isArray(to) ? to : [to],
            subject,
            html,
            ...(replyTo ? { reply_to: replyTo } : {}),
        }),
        signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`Resend API error (${response.status}): ${body}`);
    }

    return response.json();
};

const getActiveEmailProvider = () => {
    if ((process.env.GMAIL_WEBHOOK_URL || '').trim()) return 'gmail_webhook';
    if ((process.env.BREVO_API_KEY || '').trim()) return 'brevo';
    if ((process.env.RESEND_API_KEY || '').trim()) return 'resend';
    const { user, pass } = getSmtpConfig();
    if (user && pass) return 'smtp';
    return 'none';
};

const sendEmail = async (options) => {
    const { host, port, user, pass } = getSmtpConfig();
    const storeName = (process.env.FROM_NAME || process.env.STORE_NAME || 'TerraKnots').trim();
    const fromEmail = (process.env.FROM_EMAIL || user || 'terraknots.in@gmail.com').trim();
    const from = `${storeName} <${fromEmail}>`;

    if (!options?.email) {
        throw new Error('Recipient email address is required');
    }

    const errors = [];

    // 1. HTTPS providers first (never blocked on Render Free tier)
    if ((process.env.GMAIL_WEBHOOK_URL || '').trim()) {
        try {
            return await sendViaGmailWebhook({
                fromName: storeName,
                to: options.email,
                subject: options.subject,
                html: options.html,
                replyTo: options.replyTo,
            });
        } catch (err) {
            errors.push(err.message);
            console.error('Gmail webhook failed:', err.message);
        }
    }

    if ((process.env.BREVO_API_KEY || '').trim()) {
        try {
            return await sendViaBrevo({
                fromEmail,
                fromName: storeName,
                to: options.email,
                subject: options.subject,
                html: options.html,
                replyTo: options.replyTo,
            });
        } catch (err) {
            errors.push(err.message);
            console.error('Brevo delivery failed:', err.message);
        }
    }

    if ((process.env.RESEND_API_KEY || '').trim()) {
        try {
            return await sendViaResend({
                from,
                to: options.email,
                subject: options.subject,
                html: options.html,
                replyTo: options.replyTo,
            });
        } catch (err) {
            errors.push(err.message);
            console.error('Resend delivery failed:', err.message);
        }
    }

    // 2. SMTP fallback (fresh transport per attempt; falls back between port 587 and 465)
    if (!user || !pass) {
        throw new Error(
            errors[0] ||
                'Email service is not configured (set BREVO_API_KEY, GMAIL_WEBHOOK_URL, RESEND_API_KEY, or SMTP credentials)'
        );
    }

    const portsToTry = port === 465 ? [465, 587] : [port, 465];
    const message = {
        from,
        to: options.email,
        subject: options.subject,
        html: options.html,
        ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    };

    for (const tryPort of portsToTry) {
        try {
            const transporter = createSmtpTransporter({ host, port: tryPort, user, pass });
            return await transporter.sendMail(message);
        } catch (err) {
            errors.push(`SMTP(${tryPort}): ${err.message}`);
            console.error(`SMTP(${tryPort}) send failed:`, err.message);
        }
    }

    throw new Error(errors.join(' | '));
};

const getAdminNotificationEmail = (settings) => {
    const envAdmin = (process.env.ADMIN_EMAIL || '').trim();
    if (envAdmin) return envAdmin;

    const settingsEmail = (settings?.contactEmail || '').trim();
    if (settingsEmail && settingsEmail.toLowerCase() !== 'hello@terraknots.com') {
        return settingsEmail;
    }

    return 'terraknotshere@gmail.com';
};

const formatInr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const getFrontendBaseUrl = () => {
    const raw = process.env.FRONTEND_URL || 'http://localhost:3000';
    return raw.split(',')[0].trim().replace(/\/+$/, '');
};

const paymentMethodLabel = (method) => {
    if (method === 'upi_manual') return 'UPI Transfer (Manual Verification)';
    if (method === 'cod') return 'Cash on Delivery (COD)';
    return String(method || '').toUpperCase();
};

const emailShell = ({ eyebrow, title, subtitle, bodyHtml, footerNote }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 12px;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1D1D1F;line-height:1.55;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;border:1px solid #E5E5EA;overflow:hidden;">
    <tr>
      <td style="padding:32px 32px 24px;border-bottom:1px solid #F0F0F2;">
        <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#8B7355;">${escapeHtml(eyebrow)}</p>
        <h1 style="margin:0;font-size:24px;font-weight:600;letter-spacing:-0.02em;color:#1D1D1F;">${escapeHtml(title)}</h1>
        ${subtitle ? `<p style="margin:8px 0 0;font-size:14px;color:#6E6E73;">${escapeHtml(subtitle)}</p>` : ''}
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;background:#FAF9F6;border-top:1px solid #F0F0F2;font-size:12px;color:#86868B;text-align:center;">
        <p style="margin:0;">${escapeHtml(footerNote || 'TerraKnots — Handcrafted with care')}</p>
        <p style="margin:4px 0 0;">© ${new Date().getFullYear()} TerraKnots. All rights reserved.</p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const renderItemsRows = (items = []) =>
    items
        .map(
            (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #F0F0F2;font-size:14px;color:#1D1D1F;">
          <strong>${escapeHtml(item.name)}</strong><br/>
          <span style="font-size:12px;color:#6E6E73;">Qty ${item.quantity} × ${formatInr(item.price)}</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #F0F0F2;font-size:14px;font-weight:600;color:#1D1D1F;text-align:right;white-space:nowrap;">
          ${formatInr(item.quantity * item.price)}
        </td>
      </tr>`
        )
        .join('');

const renderTotalsTable = (order) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;font-size:13px;color:#6E6E73;">
    <tr>
      <td style="padding:4px 0;">Subtotal</td>
      <td style="padding:4px 0;text-align:right;color:#1D1D1F;">${formatInr(order.subtotal)}</td>
    </tr>
    <tr>
      <td style="padding:4px 0;">Shipping</td>
      <td style="padding:4px 0;text-align:right;color:#1D1D1F;">${order.shippingCharge === 0 ? 'Free' : formatInr(order.shippingCharge)}</td>
    </tr>
    ${
        order.codCharge > 0
            ? `<tr><td style="padding:4px 0;">COD Fee</td><td style="padding:4px 0;text-align:right;color:#1D1D1F;">${formatInr(order.codCharge)}</td></tr>`
            : ''
    }
    ${
        order.discount > 0
            ? `<tr><td style="padding:4px 0;color:#2E7D32;">Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}</td><td style="padding:4px 0;text-align:right;color:#2E7D32;">-${formatInr(order.discount)}</td></tr>`
            : ''
    }
    <tr>
      <td style="padding:12px 0 0;border-top:1px solid #E5E5EA;font-size:15px;font-weight:600;color:#1D1D1F;">Total</td>
      <td style="padding:12px 0 0;border-top:1px solid #E5E5EA;font-size:16px;font-weight:600;color:#1D1D1F;text-align:right;">${formatInr(order.totalAmount)}</td>
    </tr>
  </table>
`;

const getOrderConfirmationEmail = (order, customer = {}) => {
    const frontendUrl = getFrontendBaseUrl();
    const customerName = customer.name || order.shippingAddress?.fullName || 'Customer';
    const addr = order.shippingAddress || {};

    return emailShell({
        eyebrow: 'Order Confirmation',
        title: `Thank you, ${customerName}`,
        subtitle: `Order ${order.orderId} has been received.`,
        bodyHtml: `
      <div style="background:#FAF9F6;border:1px solid #EFECE6;border-radius:12px;padding:16px 20px;margin-bottom:24px;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Order ID:</strong> ${escapeHtml(order.orderId)}</p>
        <p style="margin:0 0 6px;"><strong>Date:</strong> ${new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN')}</p>
        <p style="margin:0 0 6px;"><strong>Payment:</strong> ${escapeHtml(paymentMethodLabel(order.paymentMethod))}</p>
        ${
            order.manualPaymentTransactionId
                ? `<p style="margin:0;"><strong>UPI Reference:</strong> ${escapeHtml(order.manualPaymentTransactionId)}</p>`
                : ''
        }
      </div>

      <h2 style="margin:0 0 8px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#6E6E73;">Items</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${renderItemsRows(order.items)}
      </table>
      ${renderTotalsTable(order)}

      <div style="margin-top:24px;padding-top:20px;border-top:1px solid #F0F0F2;">
        <h2 style="margin:0 0 8px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#6E6E73;">Shipping Address</h2>
        <p style="margin:0;font-size:14px;color:#1D1D1F;">
          ${escapeHtml(addr.fullName)}<br/>
          ${escapeHtml(addr.addressLine1)}${addr.addressLine2 ? `, ${escapeHtml(addr.addressLine2)}` : ''}<br/>
          ${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} — ${escapeHtml(addr.pincode)}<br/>
          Phone: ${escapeHtml(addr.phone)}
        </p>
      </div>

      <div style="margin-top:28px;text-align:center;">
        <a href="${frontendUrl}/account/orders/${order._id}" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">View Order Details</a>
      </div>
    `,
    });
};

const getAdminOrderNotificationEmail = (order, customer = {}) => {
    const frontendUrl = getFrontendBaseUrl();
    const customerName = customer.name || order.guestInfo?.name || order.shippingAddress?.fullName || 'Customer';
    const customerEmail = customer.email || order.guestInfo?.email || 'Not provided';
    const addr = order.shippingAddress || {};

    return emailShell({
        eyebrow: 'New Order Alert',
        title: `New Order ${order.orderId}`,
        subtitle: `${formatInr(order.totalAmount)} · ${paymentMethodLabel(order.paymentMethod)}`,
        bodyHtml: `
      <div style="background:#FAF9F6;border:1px solid #EFECE6;border-radius:12px;padding:16px 20px;margin-bottom:24px;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
        <p style="margin:0 0 6px;"><strong>Account Email:</strong> ${escapeHtml(customerEmail)}</p>
        <p style="margin:0 0 6px;"><strong>Phone:</strong> ${escapeHtml(addr.phone)}</p>
        <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(paymentMethodLabel(order.paymentMethod))}</p>
        ${
            order.manualPaymentTransactionId
                ? `<p style="margin:0;color:#8B7355;"><strong>UPI Transaction ID:</strong> ${escapeHtml(order.manualPaymentTransactionId)}</p>`
                : ''
        }
      </div>

      <h2 style="margin:0 0 8px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#6E6E73;">Order Items</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${renderItemsRows(order.items)}
      </table>
      ${renderTotalsTable(order)}

      <div style="margin-top:24px;padding-top:20px;border-top:1px solid #F0F0F2;">
        <h2 style="margin:0 0 8px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#6E6E73;">Delivery Address</h2>
        <p style="margin:0;font-size:14px;color:#1D1D1F;">
          ${escapeHtml(addr.fullName)}<br/>
          ${escapeHtml(addr.addressLine1)}${addr.addressLine2 ? `, ${escapeHtml(addr.addressLine2)}` : ''}<br/>
          ${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} — ${escapeHtml(addr.pincode)}<br/>
          Phone: ${escapeHtml(addr.phone)}
        </p>
        ${
            order.orderNotes
                ? `<p style="margin:12px 0 0;font-size:13px;color:#6E6E73;"><strong>Customer Note:</strong> ${escapeHtml(order.orderNotes)}</p>`
                : ''
        }
      </div>

      <div style="margin-top:28px;text-align:center;">
        <a href="${frontendUrl}/admin/orders/${order._id}" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">Open Order in Admin</a>
      </div>
    `,
        footerNote: 'TerraKnots Store Notification',
    });
};

const getOrderStatusUpdateEmail = (order, customer = {}) => {
    const frontendUrl = getFrontendBaseUrl();
    const customerName = customer.name || order.shippingAddress?.fullName || 'Customer';
    const trackingBlock = order.trackingId
        ? `<div style="background:#FAF9F6;border:1px solid #EFECE6;border-radius:12px;padding:16px 20px;margin:20px 0;font-size:13px;">
             <p style="margin:0 0 6px;"><strong>Courier:</strong> ${escapeHtml(order.courierName || 'Courier Partner')}</p>
             <p style="margin:0;"><strong>Tracking ID:</strong> ${escapeHtml(order.trackingId)}</p>
           </div>`
        : '';

    return emailShell({
        eyebrow: 'Order Update',
        title: `Order ${order.orderId} is ${order.orderStatus}`,
        subtitle: `Hi ${customerName}, here is an update on your TerraKnots order.`,
        bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;color:#1D1D1F;">
        Your order status has been updated to <strong style="text-transform:capitalize;">${escapeHtml(order.orderStatus)}</strong>.
      </p>
      ${trackingBlock}
      <div style="margin-top:24px;text-align:center;">
        <a href="${frontendUrl}/account/orders/${order._id}" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">Track Order</a>
      </div>
    `,
    });
};

const getPasswordResetEmail = (resetUrl, name) =>
    emailShell({
        eyebrow: 'Account Security',
        title: 'Reset your password',
        subtitle: `Hi ${name}, use the button below to choose a new password.`,
        bodyHtml: `
      <p style="margin:0 0 24px;font-size:14px;color:#1D1D1F;">
        This link expires in 10 minutes. If you didn't request a password reset, you can safely ignore this email.
      </p>
      <div style="text-align:center;margin-bottom:24px;">
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">Reset Password</a>
      </div>
      <p style="margin:0;font-size:12px;color:#6E6E73;word-break:break-all;">
        Or copy this URL: ${escapeHtml(resetUrl)}
      </p>
    `,
    });

const getWelcomeEmail = (name) => {
    const frontendUrl = getFrontendBaseUrl();
    return emailShell({
        eyebrow: 'Welcome to TerraKnots',
        title: `Welcome, ${name}`,
        subtitle: 'Your account is ready.',
        bodyHtml: `
      <p style="margin:0 0 20px;font-size:14px;color:#1D1D1F;">
        Thank you for creating an account with TerraKnots. Explore our small-batch handmade crochet, resin, and clay pieces — you can now sign in anytime to place orders and track deliveries.
      </p>
      <div style="text-align:center;">
        <a href="${frontendUrl}/shop" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">Browse Collection</a>
      </div>
    `,
    });
};

const getPaymentConfirmedEmail = (order, customer = {}) => {
    const frontendUrl = getFrontendBaseUrl();
    const customerName = customer.name || order.shippingAddress?.fullName || 'Customer';

    return emailShell({
        eyebrow: 'Payment Verified',
        title: `Payment confirmed for ${order.orderId}`,
        subtitle: `Hi ${customerName}, your payment has been verified and your order is confirmed.`,
        bodyHtml: `
      <div style="background:#FAF9F6;border:1px solid #EFECE6;border-radius:12px;padding:16px 20px;margin-bottom:24px;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Order ID:</strong> ${escapeHtml(order.orderId)}</p>
        <p style="margin:0 0 6px;"><strong>Amount Paid:</strong> ${formatInr(order.totalAmount)}</p>
        <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(paymentMethodLabel(order.paymentMethod))}</p>
        ${
            order.manualPaymentTransactionId
                ? `<p style="margin:0;"><strong>UPI Reference:</strong> ${escapeHtml(order.manualPaymentTransactionId)}</p>`
                : ''
        }
      </div>

      <h2 style="margin:0 0 8px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#6E6E73;">Items</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${renderItemsRows(order.items)}
      </table>
      ${renderTotalsTable(order)}

      <div style="margin-top:28px;text-align:center;">
        <a href="${frontendUrl}/account/orders/${order._id}" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:500;">View Order</a>
      </div>
    `,
    });
};

module.exports = {
    sendEmail,
    getActiveEmailProvider,
    getAdminNotificationEmail,
    getOrderConfirmationEmail,
    getAdminOrderNotificationEmail,
    getOrderStatusUpdateEmail,
    getPaymentConfirmedEmail,
    getPasswordResetEmail,
    getWelcomeEmail,
};
