import * as FileSystem from 'expo-file-system';

const API_KEY = process.env.EXPO_PUBLIC_OCR_API_KEY;
const API_URL = 'https://api.openai.com/v1/chat/completions';

export interface ScannedItem {
    name: string;
    quantity: number;
    price: number;
    productQuantity: number;  // e.g., 250 for "250g"
    unit: string;             // e.g., "g", "kg", "ml", "L", "pcs"
    category: string;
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

        const systemPrompt = `You are an inventory assistant for Indian Kirana stores. Extract items from the handwritten list in the image.

Return ONLY a JSON array with objects containing:
- "name": string (product name without quantity/unit, e.g., "Milk" not "Milk 500ml")
- "quantity": number (how many units the shop owner has)
- "price": number (price per unit in rupees)
- "productQuantity": number (the size/amount per unit, e.g., 500 for "500ml milk", 1 for "Eggs")
- "unit": string (one of: "g", "kg", "ml", "L", "pcs")
- "category": string (one of: "Dairy", "Bakery", "Snacks", "Grocery", "Other")

Examples:
- "Amul Milk 500ml" → name: "Amul Milk", productQuantity: 500, unit: "ml", category: "Dairy"
- "Tea 250g" → name: "Tea", productQuantity: 250, unit: "g", category: "Grocery"
- "Eggs" → name: "Eggs", productQuantity: 1, unit: "pcs", category: "Dairy"

If a field is unreadable, use reasonable defaults (productQuantity: 1, unit: "pcs", category: "Other").
If you cannot find ANY inventory items, respond with a brief sentence explaining why.
Do not include markdown formatting.`;

        const payload = {
            model: process.env.EXPO_PUBLIC_OCR_MODEL,
            messages: [
                {
                    role: "system",
                    content: systemPrompt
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
            max_tokens: 1500,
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


