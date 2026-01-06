import multer from 'multer';

// store attachments in memory for immediate sending
const storage = multer.memoryStorage();
export const upload = multer({ storage });
