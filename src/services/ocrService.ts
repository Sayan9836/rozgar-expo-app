import * as FileSystem from 'expo-file-system';

const API_KEY = process.env.EXPO_PUBLIC_OCR_API_KEY;
const API_URL = 'https://api.openai.com/v1/chat/completions';

export interface ScannedItem {
    name: string;
    quantity: number;
    price: number;
}

export const processPaperList = async (imageUri: string): Promise<ScannedItem[]> => {
    if (!API_KEY) {
        const error = 'API Key is missing. Please check your .env file.';
        console.error('OCR Error:', error);
        throw new Error(error);
    }

    try {
        console.log('📸 Starting OCR processing for image:', imageUri);

        // 1. Convert image to Base64 using modern FileSystem API
        const file = new FileSystem.File(imageUri);
        const base64Image = await file.base64();

        console.log('✅ Image converted to Base64, size:', base64Image.length);

        const payload = {
            model: process.env.EXPO_PUBLIC_OCR_MODEL,
            messages: [
                {
                    role: "system",
                    content: "You are an inventory assistant. Extract items from the handwritten list in the image. Return ONLY a JSON array with objects containing 'name' (string), 'quantity' (number), and 'price' (number). If any field is missing or unreadable, set it to null. If you cannot find ANY valid inventory items, respond with a single brief sentence explaining why (e.g., 'Image is too blurry' or 'No inventory list visible' or 'Image shows a computer screen'). Keep error messages under 50 words. Do not include markdown formatting."
                },
                {
                    role: "user",
                    content: [
                        { type: "text", text: "Extract these items." },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:image/jpeg;base64,${base64Image}`,
                                detail: "high"
                            }
                        }
                    ]
                }
            ],
            max_tokens: 1000,
        };

        console.log('🚀 Sending request to OpenAI API...');

        // 3. Call OpenAI API
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        console.log('📥 Received response from API:', JSON.stringify(data, null, 2));

        if (data.error) {
            console.error('❌ API Error:', data.error);
            throw new Error(data.error.message);
        }

        const content = data.choices[0].message.content;
        console.log('📝 AI Response:', content);

        const rawItems = parseOCRResponse(content);
        console.log('🔍 Parsed items:', rawItems);

        // Check if AI provided an explanation instead of items
        if ((rawItems as any).aiExplanation) {
            const explanation = (rawItems as any).aiExplanation;
            console.log('ℹ️ AI Explanation:', explanation);
            throw new Error(explanation);
        }

        // 4. Validate Items
        const errors: string[] = [];
        const validItems: ScannedItem[] = [];

        rawItems.forEach((item: any, index: number) => {
            const missingFields: string[] = [];
            if (!item.name) missingFields.push("Name");
            if (item.quantity === null || item.quantity === undefined) missingFields.push("Quantity");
            if (item.price === null || item.price === undefined) missingFields.push("Price");

            if (missingFields.length > 0) {
                const itemName = item.name || `Item #${index + 1}`;
                errors.push(`• ${itemName}: Missing ${missingFields.join(', ')}`);
            } else {
                validItems.push(item);
            }
        });

        if (errors.length > 0) {
            const errorMessage = `Please check your list for the following issues:\n\n${errors.join('\n')}`;
            console.error('⚠️ Validation Errors:', errorMessage);
            throw new Error(errorMessage);
        }

        console.log('✅ Validation passed! Found', validItems.length, 'valid items');
        return validItems;

    } catch (error: any) {
        console.error('❌ OCR Error:', error);
        console.error('❌ Error Stack:', error.stack);
        throw error;
    }
};

const parseOCRResponse = (content: string): any[] => {
    try {
        // Clean up any potential markdown code blocks
        const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanContent);

        // Return the parsed array
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        // If JSON parsing fails, the AI likely returned a text explanation
        console.log("AI returned text explanation instead of JSON:", content);
        // Return empty array with the explanation attached
        const result: any = [];
        result.aiExplanation = content;
        return result;
    }
};


