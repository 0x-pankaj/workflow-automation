import { GoogleGenAI, Type } from "@google/genai";
import { GEMENI_API } from "./config";

// Configure the client
const ai = new GoogleGenAI({
  apiKey: GEMENI_API,
});
interface Mettingarg {
  attendees: string[];
  planning: string;
  time: string;
  date: string;
  topic: string;
}

const scheduleMeeting = (arg: Mettingarg) => {
  console.log(`Metting has been scheduled MettingId: ${Math.random()},  `);
};

// Define the function declaration for the model
const additionDeclartion = {
  name: "addititon",
  description: "add of  two number a and b",
  parameters: {
    type: Type.OBJECT,
    properties: {
      a: {
        type: Type.NUMBER,
      },
      b: {
        type: Type.NUMBER,
      },
    },
    required: ["a", "b"],
  },
};

const multipleDeclaration = {
  name: "multiplication",
  description: "multiply two number a and b",
  parameters: {
    type: Type.OBJECT,
    properties: {
      a: {
        type: Type.NUMBER,
      },
      b: {
        type: Type.STRING,
      },
    },
    required: ["a", "b"],
  },
};

// Send request with function declarations
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "First calculate 3 + 4, then multiply the result by 2.",
  config: {
    tools: [
      {
        functionDeclarations: [additionDeclartion, multipleDeclaration],
      },
    ],
  },
});

console.log("resonse: ", response);

const addition = ({ a, b }: { a: number; b: number }) => {
  console.log(a + b);
  return a + b;
};

const multiplication = ({ a, b }: { a: number; b: number }) => {
  console.log(a * b);
  return a * b;
};

// Check for function calls in the response
if (response.functionCalls && response.functionCalls.length > 0) {
  const functionCall = response.functionCalls;
  let result;
  for (const call of functionCall) {
    console.log(call);

    switch (call.name) {
      case "addition":
        result = addition(call.args);
        break;
      case "multiply":
        result = multiplication(call.args);
        break;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "First calculate 3 + 4, then multiply the result by 2.",
      config: {
        tools: [
          {
            functionDeclarations: [additionDeclartion, multipleDeclaration],
          },
        ],
      },
    });
  }
} else {
  console.log("No function call found in the response.");
  console.log(response.text);
}
