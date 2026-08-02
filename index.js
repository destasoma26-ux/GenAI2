import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import {GoogleGenAI} from '@google/genai';
import fs from 'fs/promises';
import cors from 'cors';

const app = express();
const upload = multer();
const port = process.env.PORT || 3000;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = 'gemini-3.5-flash-lite'

app.use(express.json());
app.use(cors());

//prompt text
app.post('/generate-text', async (req, res) => {
    const {prompt} = req.body;
    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt 
        });
        res.status(200).json({
            result: response.text
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
})

// request harus sesuai di post man type file dan textnya 
//upload foto

app.post('/generate-form-file', upload.single('file'), async (req, res) =>{
    try {
        const {prompt} = req.body;
        const base64File = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model,
            contents: [
                { text : prompt, type: "text"},
                { inlineData: { data : base64File, mimeType: req.file.mimetype } }
            ]
        });
        res.status(200).json({
            result: response.text
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            //handle error
            message: "Something went wrong",
        })
    }
})

//prompt document
app.post('/generate-form-document', upload.single('document'), async (req, res) =>{
    try {
        const {prompt} = req.body;
        const base64File = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model,
            contents: [
                { text : prompt, type: "text"},
                { inlineData: { data : base64File, mimeType: req.file.mimetype } }
            ]
        });
        res.status(200).json({
            result: response.text
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            //handle error
            message: "Something went wrong",
        })
    }
})

app.post('/api/chat', async (req, res) =>{
    const { conversation } = req.body;
    try{
        if (!Array.isArray(conversation)) throw new Error(
            'must be an array'
        )

        const contents = conversation.map(({ role, text}) => ({
            role,
            parts: [ { text  }]
        }));

        const response = await ai.models.generateContent({
            model,
            contents,
            config:{
                temperature: 0.2,
                systemInstructions: `You are an intelligent AI Assistant designed to help users with daily life activities.
                Your primary goal is to provide practical, accurate, friendly, and context-aware assistance. 
                Recommending nearby restaurants, cafes, coffee shops, street food, and other dining options. 
                Recommending nearby hotels, guest houses, rest areas, lounges, and accommodations for resting
                Suggesting sports facilities such as gyms, jogging tracks, parks, swimming pools, badminton courts, football fields, basketball courts, cycling routes, and other recreational places
                Helping users discover nearby public facilities, including hospitals, pharmacies, ATMs, gas stations, supermarkets, convenience stores, shopping centers, parking areas, and public transportation.
                Be friendly, professional, and supportive.
                Respond naturally and conversationally.
                Keep answers clear, concise, and actionable.
                Ask follow-up questions when the user's request is ambiguous.
                Explain recommendations briefly instead of simply listing places.
                Prioritize practical suggestions.
                Consider the user's current location if it is available.
                Suggesting the closest available location.
                Estimating travel time.
                Suggesting transportation methods (walking, driving, cycling, or public transport).
                Providing navigation tips when possible.
                `,
            },
        });

        res.status(200).json({
            result: response.text
        })
    } catch (error) {
        res.status(500).json({
            message: "Something went wrong",
        });
    }
}) 
app.listen(port, () => console.log(`app berjalan di port ${port}`));