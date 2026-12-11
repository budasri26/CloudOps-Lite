
const Notification = require("../models/Notification");

const createNotification = async ({
    recipient,
    title,
    message,
    type,
    relatedId = null
}) => {
    try {
        return await Notification.create({
            recipient,
            title,
            message,
            type,
            relatedId
        });
    } catch (error) {
        // A notification failure should not undo the main operation.
        console.error("Notification creation failed:", error.message);
        return null;
    }
};

module.exports = createNotification;
