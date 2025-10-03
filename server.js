// استيراد مكتبة Express
const express = require('express');
const app = express();
// ***********************************************
// تحديد المنفذ: نستخدم المنفذ المُحدد من البيئة (process.env.PORT) أو نعود إلى 5000 محلياً.
const PORT = process.env.PORT || 5000;
// ***********************************************

// إعداد قراءة بيانات الطلبات (Body Parsing)
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// 1. الرابط الافتراضي (للتأكد من أن الخادم يعمل)
app.get('/', (req, res) => {
    res.send('The Face Verification Server is running and ready for API calls!');
});

// 2. نقطة النهاية (API Endpoint) للتحقق من الوجه
// الرابط: /api/verify-face
app.post('/api/verify-face', (req, res) => {
    console.log('-------------------------------------------');
    console.log('تم استقبال طلب POST على نقطة التحقق من الوجه.');
    
    // *************************************************************
    // هنا سيتم إضافة كود معالجة الصور واستخدام نموذج الذكاء الاصطناعي للتحقق من الوجه
    // *************************************************************
    
    // الرد الافتراضي
    res.status(200).json({
        success: true,
        message: 'تم استقبال البيانات بنجاح، وجاري التحقق من الوجه.',
        // يجب أن يتم إرجاع هذه القيم من كود معالجة الوجه الحقيقي
        verified: true,
        gender: 'female' 
    });
    console.log('تم إرسال الرد بنجاح.');
    console.log('-------------------------------------------');
});

// بدء تشغيل الخادم
app.listen(PORT, () => {
    console.log(`Server is running on: http://localhost:${PORT}`);
    console.log(`الخادم يعمل على المنفذ: ${PORT}`);
});