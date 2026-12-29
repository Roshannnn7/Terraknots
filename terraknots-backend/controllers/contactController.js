const Contact = require('../models/Contact');
const Settings = require('../models/Settings');
const { sendEmail, getAdminNotificationEmail } = require('../utils/sendEmail');

exports.createContact = async (req, res, next) => {
    try {
        const contact = await Contact.create(req.body);
        const settings = await Settings.findOne().lean().catch(() => null);

        if (settings?.notifications?.emailOnNewMessage !== false) {
            const adminEmail = getAdminNotificationEmail(settings);
            await sendEmail({
                email: adminEmail,
                replyTo: req.body.email,
                subject: `New Contact Message — ${req.body.subject}`,
                html: `
                  <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;color:#1D1D1F;max-width:560px;margin:0 auto;">
                    <h2 style="margin-bottom:12px;">New Contact Form Message</h2>
                    <p><strong>Name:</strong> ${req.body.name}</p>
                    <p><strong>Email:</strong> ${req.body.email}</p>
                    <p><strong>Phone:</strong> ${req.body.phone || 'Not provided'}</p>
                    <p><strong>Subject:</strong> ${req.body.subject}</p>
                    <p><strong>Message:</strong></p>
                    <p style="background:#FAF9F6;padding:12px;border-radius:8px;">${req.body.message}</p>
                  </div>
                `,
            }).catch((emailError) => {
                console.error('Error sending contact notification:', emailError.message);
            });
        }

        res.status(201).json({
            success: true,
            message: "Your message has been sent. We'll respond within 24 hours.",
            contact,
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllContacts = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const query = status ? { status } : {};

        const skip = (Number(page) - 1) * Number(limit);
        const contacts = await Contact.find(query)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip(skip);

        const total = await Contact.countDocuments(query);

        res.status(200).json({
            success: true,
            count: contacts.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            contacts,
        });
    } catch (error) {
        next(error);
    }
};

exports.updateContactStatus = async (req, res, next) => {
    try {
        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Contact updated successfully',
            contact,
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteContact = async (req, res, next) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        await contact.deleteOne();
        res.status(200).json({ success: true, message: 'Contact deleted successfully' });
    } catch (error) {
        next(error);
    }
};
