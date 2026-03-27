
async function callRecognitionAPI(embedding) {
  await new Promise(r => setTimeout(r, 100));
  return { name: "User_" + Math.floor(Math.random() * 100) };
}

export {
    callRecognitionAPI
}