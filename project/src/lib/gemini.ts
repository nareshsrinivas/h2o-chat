import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from './supabase';

const genAI = new GoogleGenerativeAI('AIzaSyCZUQdL2G0i3gVyPylaUPwDdrKDHnxj_KI');

export async function getChatResponse(message: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    // First, search for relevant water laws in the database
    const { data: waterLaws } = await supabase
      .from('water_laws')
      .select('content')
      .textSearch('content', message)
      .limit(3);

    let contextPrompt = '';
    if (waterLaws && waterLaws.length > 0) {
      contextPrompt = `\n\nRelevant water laws and regulations:\n${waterLaws.map(law => law.content).join('\n')}`;
    }
    
    const prompt = `You are an expert in water management and distribution systems. Please provide accurate information about water laws and regulations based on the following query: ${message}${contextPrompt}

    If there are relevant water laws provided above, please reference them in your response. Format your response in a clear, structured way using markdown.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    // Save the conversation to the database
    await supabase.from('conversations').insert({
      title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
      user_id: (await supabase.auth.getUser()).data.user?.id
    });

    return response.text();
  } catch (error) {
    console.error('Error in getChatResponse:', error);
    throw new Error('Failed to get AI response');
  }
}