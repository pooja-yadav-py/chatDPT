console.log("hii welcome")
const chatContainer = document.getElementById('chat-container');
const askBtn = document.getElementById('ask')

const input = document.getElementById('input');
console.log(input)




async function generate(text){
    /*
     1. Append message to UI
     2. Send it to LLM
     3. Append response to UI 
    */
    const msg = document.createElement('div');
    msg.className = `my-6 bg-rose-500 p-3 rounded-xl ml-auto max-w-fit`
    msg.textContent = text;
    chatContainer?.appendChild(msg)
    input.value = '';

    const loading = document.createElement('div');
    loading.className = `my-6 animate-pulse`
    loading.textContent = 'Thinking...'
    chatContainer.appendChild(loading)

    //call server
    const assistantMessage = await callServer(text);

    const assistantMsgElem = document.createElement('div');
    assistantMsgElem.className = `max-w-fit`
    assistantMsgElem.textContent = assistantMessage;
    loading.remove()
    chatContainer?.appendChild(assistantMsgElem)
    input.value = '';
    console.log('Assistant Message: ', assistantMessage)


}

async function callServer(inputText){
    const response = await fetch('http://localhost:3003/chat',{
        method: 'POST',
        headers: {
            'content-type' : 'application/json'
        },
        body: JSON.stringify({message: inputText})
    })
    if(!response.ok){
        throw new Error("Error generating the response.")
    }
    const result = await response.json()
    return result.message;
}


const handleEnter = async (e) =>{
    if(e.key ==='Enter'){    
        console.log(e)
        const text = input?.value.trim();
        console.log(text)
        if(!text){
            return;
        }
        await generate(text)
    }
} 

const handleClick = async (e) =>{
    const text = input?.value.trim()
    if(!text){
        return;
    }
    await generate(text)
}



input?.addEventListener('keyup', handleEnter);
askBtn?.addEventListener('click',handleClick)

