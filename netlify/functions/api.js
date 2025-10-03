// api.js
const express = require('express');
const app = express();

// ليس ضرورياً لـ Netlify، لكن نتركه للاختبار المحلي إذا لزم الأمر
const PORT = process.env.PORT || 5000; 

// إعداد قراءة بيانات الطلبات (Body Parsing)
// هذا مهم لاستقبال بيانات الصور المشفرة (Base64)
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// 1. الرابط الافتراضي (للتأكد من أن الخادم يعمل)
// سيتم الوصول إليه عبر https://your-site.netlify.app/api/
app.get('/', (req, res) => {
    res.send('The Face Verification API is running and ready on Netlify Serverless Function!');
});

// 2. نقطة النهاية (API Endpoint) للتحقق من الوجه
// سيتم الوصول إليه عبر: https://your-site.netlify.app/api/verify-face
app.post('/api/verify-face', (req, res) => {
    console.log('-------------------------------------------');
    console.log('تم استقبال طلب POST للتحقق من الوجه.');
    
    // *************************************************************
    // ** ستتم إضافة كود معالجة الصور واستخدام نموذج الذكاء الاصطناعي هنا لاحقاً **
    // *************************************************************
    
    // الرد الافتراضي
    res.status(200).json({
        success: true,
        message: 'تم استقبال البيانات بنجاح، وجاري التحقق من الوجه.',
        // يجب أن يتم إرجاع هذه القيم من كود معالجة الوجه الحقيقي
        verified: true, // مثلاً: تم التحقق بنجاح
        gender: 'female' 
    });
    console.log('تم إرسال الرد بنجاح.');
    console.log('-------------------------------------------');
});

// *************************************************************
// التصدير الحاسم لـ Netlify:
// تصدير تطبيق Express بدلاً من تشغيله
// *************************************************************
// إذا كنت تختبر محلياً
if (process.env.NODE_ENV !== 'production' && !process.env.NETLIFY) {
  app.listen(PORT, () => {
      console.log(`Server is running locally on: http://localhost:${PORT}`);
  });
}

// التصدير الرئيسي (Module Export) required by Netlify Serverless
module.exports = app;