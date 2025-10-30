import readline from 'node:readline/promises';
import Groq from "groq-sdk";
import dotenv from 'dotenv';
import {tavily} from '@tavily/core';

// This loads your .env file (where you store your API keys securely).
dotenv.config();


// Initialize APIs
const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY})
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


// async function main(){
  //Ask Groq for a Chat Completion
//     const completions = await groq.chat.completions.create({
//         temperature:0,
//         //top_p: 0.5,
//         //stop: 'ga',
//         // max_completion_tokens:1000,
//         frequency_penalty:1,
//         presence_penalty:1, 
//         model:'llama-3.3-70b-versatile',
//         response_format:{type:'json_object'},
//         // messages:[
//         //     {
//         //         role: 'system',
//         //         content: `You are Jarvis, a smart personal assistant. your task is to analyse given review and return the sentiment.
//         //         Classify the review as positve, nagative and nutural. You must return the result in Valid JSON structure.
//         //         example: {"sentiment":"Negative"}`
//         //     },
//         //     {
//         //         role: 'user',
//         //         content: 'if a user give 2 rating then what will be the feedback?'
//         //     }
//         // ]
//         messages:[
//             {
//                 role:'system',
//                 content: `You are an interview grader assistant. Your task is to generate candidate
//                 evaluation score. Output must be following JSON structure:
//                 {
//                     "confidence": number(1-10 scale),
//                     "accuracy": number(1-10 scale),
//                     "pass": boolean(true or false)
//                 }
//                 The response must:
//                 1.Include all fields shown above
//                 2.Use only the exact fields name shown
//                 3.Follow the exact data types specified
//                 4.Contain only the json object and nothing else
//                 `
//             },
//             {
//                 role: 'user',
//                 content: `q.What does === do in javascript?
//                 a. It checks strict equality-both value and type must watch.
                
//                 q.How do you create a promise that resolves after 1 second?
//                 a.const p = new Promise(r => setTimeout(r,1000))`
//             }
//         ]
//     })

//     console.log(completions.choices[0].message.content)
// }





// ===Tool-calling===
export async function generate(userMessage){


  const messages = [
    {
        role: 'system',
        content: `You are Jarvis, a smart personal assistant. Who answers the asked questions.
        you have access to following tools:
        1. searchWeb({query}: {query: string}) // search the latest information and realtime data on the internet.//
        current datetime: ${new Date().toUTCString()}`
    },
    // {
    //     role: 'user',
    //     content: 'when was iphone 16 launched?'
    //     //what is the current weather in Mumbai?
    // }
] 

    messages.push({
      role:'user',
      content: userMessage,
    })

    while(true){
      const completions = await groq.chat.completions.create({
        model:'llama-3.3-70b-versatile',
        temperature: 0,
        messages:messages,
        tools:[
            {
                "type": "function",
                "function": {
                  "name": "webSearch",
                  "description": "search the latest information and realtime data on the internet.",
                  "parameters": {
                    "type": "object",
                    "properties": {
                      "query": {
                        "type": "string",
                        "description": "The Search query to perform search on."
                      },
                      
                    },
                    "required": ["query"],
                  }
                }
            }
        ],
        tool_choice:'auto'   
    })
    console.log(completions.choices[0].message)
    messages.push(completions.choices[0].message)
    const toolCalls = completions.choices[0].message.tool_calls
  
    if(!toolCalls){
      console.log(`Assistant: ${completions.choices[0].message.content}`)
      return completions.choices[0].message.content;
    }
  
    for(const tool of toolCalls){
       console.log('tool: ', tool)
      const functionName = tool.function.name;
      const functionParams = tool.function.arguments;
      
      if(functionName === 'webSearch'){
         const toolResult = await webSearch(JSON.parse(functionParams))
         console.log(toolResult) 
        messages.push({
          tool_call_id: tool.id,
          role:'tool',
          name:functionName,
          content:toolResult
        })
        //return toolResult
      }
      
    }
    }
    console.log("messsss:",messages)
  
  
    
  //   const completions2 = await groq.chat.completions.create({
  //     model:'llama-3.3-70b-versatile',
  //     temperature: 0,
  //     messages: messages,
  //     tools:[
  //         {
  //             "type": "function",
  //             "function": {
  //               "name": "webSearch",
  //               "description": "search the latest information and realtime data on the internet.",
  //               "parameters": {
  //                 "type": "object",
  //                 "properties": {
  //                   "query": {
  //                     "type": "string",
  //                     "description": "The Search query to perform search on."
  //                   },
                    
  //                 },
  //                 "required": ["query"],
  //               }
  //             }
  //         }
  //     ],
  //     tool_choice:'auto'   
  // })

  //   console.log(JSON.stringify(completions2.choices[0].message,null,2))
}



async function webSearch({ query }){
    //Here we will do tavily api call
    console.log("calling web search...")

    const response = await tvly.search(query);
    //console.log(response)

    const finalResult = response.results.map(result => result.content).join('\n\n')
    // console.log(finalResult)

    return finalResult;
}


//console.log("welcome to zen AI");

// Groq SDK: lets you talk to Groq’s LLM (like OpenAI’s GPT models).

// dotenv: helps load secret API keys from a .env file.

// tavily: is a web search API library for getting real-time data.
// system → tells the AI its role (instructions).

// user → is your actual question.

// model → specifies which AI model to use.

// temperature: 0 → makes the output more factual and less random.

// tools → describes a tool (function) the AI can use — here, it’s webSearch.

// tool_choice: 'auto' → lets the model decide when to use that tool.
