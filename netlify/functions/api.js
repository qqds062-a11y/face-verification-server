// api.js

const faceapi = require('face-api.js');
const canvas = require('canvas');
const fs = require('fs');
const path = require('path');

// يجب تعريف هذه العناصر لمحاكاة بيئة المتصفح المطلوبة من face-api.js
const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

// المسار الذي حفظت فيه ملفات النماذج (يجب أن يكون relative path من ملف api.js)
const MODEL_PATH = path.join(__dirname, 'weights');

// دالة تحميل النماذج (يجب تشغيلها مرة واحدة فقط)
async function loadModels() {
    try {
        console.log('Loading AI models...');
        await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODEL_PATH);
        await faceapi.nets.ageGenderNet.loadFromDisk(MODEL_PATH);
        console.log('Models loaded successfully.');
    } catch (e) {
        console.error('Failed to load AI models:', e);
        throw new Error('AI Model Loading Failed');
    }
}

// دالة الكشف عن الوجه والنوع
async function detectFaceAndGender(imageBuffer) {
    // إنشاء عنصر صورة (Image) من البوفر (Buffer) باستخدام مكتبة Canvas
    const img = new Image();
    img.src = imageBuffer;

    // تشغيل عملية الكشف والتحليل
    const detections = await faceapi.detectSingleFace(img, new faceapi.SsdMobilenetv1Options())
        .withAgeAndGender();

    return detections;
}

// دالة Serverless الرئيسية (Handler)
// ملاحظة: تختلف طريقة التعامل مع (req, res) بناءً على بيئة Serverless المستخدمة
module.exports = async (req, res) => {
    // تهيئة CORS لبيئات معينة إذا كنت تحتاج إليها
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    if (!req.body) {
        return res.status(400).json({ error: 'Image data is missing.' });
    }

    try {
        // 1. التأكد من تحميل النماذج (لضمان التحميل مرة واحدة في بيئات Lambda)
        // يمكن استخدام متغير خارجي لضمان عدم التحميل في كل استدعاء
        if (!global.modelsLoaded) {
            await loadModels();
            global.modelsLoaded = true;
        }
        
        // 2. معالجة البوفر (Buffer)
        // يُفترض أن req.body هو بافر الصورة (قد تحتاج إلى تحويله أولاً حسب بيئة Serverless)
        const imageBuffer = Buffer.from(req.body);

        // 3. تشغيل كود الذكاء الاصطناعي الفعلي
        const result = await detectFaceAndGender(imageBuffer);

        if (result) {
            const { gender, genderProbability, age } = result;

            // منطق التحقق المطلوب (مثلاً، النوع "ذكر" بثقة تزيد عن 85%)
            if (gender === 'male' && genderProbability > 0.85) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Face and type verification passed.',
                    gender: gender,
                    confidence: genderProbability.toFixed(2),
                    age: Math.round(age)
                });
            } else {
                return res.status(403).json({
                    status: 'failed',
                    message: 'Face detected, but type verification failed (gender or confidence too low).',
                    gender: gender,
                    confidence: genderProbability ? genderProbability.toFixed(2) : 'N/A',
                    age: Math.round(age)
                });
            }
        } else {
            return res.status(400).json({
                status: 'failed',
                message: 'No face detected in the image.'
            });
        }

    } catch (error) {
        console.error('API Execution Error:', error);
        return res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
};