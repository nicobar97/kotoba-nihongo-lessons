import React,{useEffect,useRef,useState}from'react';
import{Mic,MicOff,Send,Keyboard}from'lucide-react';

/**
 * Japanese answer field with optional browser-native speech recognition.
 * Speech recognition is permissioned only after a deliberate button click.
 */
export default function AnswerInput({value,onChange,onSubmit,disabled=false}) {
  const [listening,setListening]=useState(false);
  const [message,setMessage]=useState('');
  const recognitionRef=useRef(null);
  const baseValue=useRef(value);

  const SpeechRecognition=typeof window!=='undefined'&&(window.SpeechRecognition||window.webkitSpeechRecognition);
  useEffect(()=>()=>{try{recognitionRef.current?.abort()}catch{}},[]);

  function startVoice(){
    if(!SpeechRecognition){setMessage('Il riconoscimento vocale non è disponibile in questo browser. Puoi digitare la risposta.');return}
    setMessage('');
    try{
      const recognition=new SpeechRecognition();
      recognition.lang='ja-JP';
      recognition.interimResults=true;
      recognition.continuous=false;
      recognitionRef.current=recognition;
      baseValue.current=value;
      let finalText='';
      recognition.onstart=()=>setListening(true);
      recognition.onresult=(event)=>{
        let interim='';
        for(let i=event.resultIndex;i<event.results.length;i++){
          const text=event.results[i][0]?.transcript||'';
          if(event.results[i].isFinal)finalText+=text;else interim+=text;
        }
        onChange([baseValue.current,finalText,interim].filter(Boolean).join(' ').trim());
      };
      recognition.onerror=(event)=>{
        setListening(false);
        const explanation=event.error==='not-allowed'||event.error==='service-not-allowed'
          ?'Consenti l’accesso al microfono nelle impostazioni del browser, oppure digita la risposta.'
          :event.error==='no-speech'?'Non ho sentito una risposta. Riprova o digita il testo.'
          :'La dettatura si è interrotta. Puoi riprovare o digitare il testo.';
        setMessage(explanation);
      };
      recognition.onend=()=>{setListening(false);recognitionRef.current=null};
      recognition.start();
    }catch{setListening(false);setMessage('Non riesco ad avviare il microfono. Digita la risposta oppure riprova.')}
  }
  function stopVoice(){try{recognitionRef.current?.stop()}catch{}setListening(false)}
  function submit(e){e.preventDefault();if(!disabled&&value.trim())onSubmit()}

  return <form className="answer-input" onSubmit={submit}>
    <label className="answer-input-label" htmlFor="japanese-answer"><Keyboard size={15}/> La tua risposta</label>
    <div className="answer-input-row">
      <input id="japanese-answer" value={value} onChange={e=>{onChange(e.target.value);setMessage('')}} placeholder="Scrivi in giapponese…" lang="ja" autoComplete="off" disabled={disabled}/>
      <button type="button" className={'voice-button '+(listening?'is-listening':'')} onClick={listening?stopVoice:startVoice} disabled={disabled} aria-label={listening?'Ferma dettatura':'Rispondi con la voce'} title={SpeechRecognition?'Dettatura giapponese':'Dettatura non disponibile in questo browser'}>{listening?<MicOff size={17}/>:<Mic size={17}/>}<span>{listening?'Ferma':'Voce'}</span></button>
      <button type="submit" className="answer-submit" disabled={disabled||!value.trim()}><Send size={16}/><span>Invia</span></button>
    </div>
    <div className="answer-input-hint" aria-live="polite">{message|| (listening?'In ascolto in giapponese… Tocca Ferma quando hai finito.':'Puoi scrivere o dettare. Il browser può inviare l’audio al proprio servizio di riconoscimento vocale per trascriverlo.')}</div>
  </form>
}
