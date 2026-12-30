/* Academy v324 */
// Small original studies. The view, audition and Studio all consume the same MIDI events.
window.vdDecisions=(()=>{
'use strict';
const units=new Map();
function add(id,title,idea,task,question,correct,other,reason,options){
 if(units.has(id))throw Error("Taller duplicado "+id);
 units.set(id,{title,idea,task,question,correct,other,reason,options})
}
const note=(p,s,d=3,v=85)=>({p,s,d,v});
const line=(...ps)=>ps.flatMap((p,i)=>p?[note(p,i*4)]:[]);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).flat();
const melody=(label,notes,mode='major',bpm=100)=>({label,notes,mode,bpm});
const pulse=(label,n,d,step,count,accent)=>({label,n,d,bpm:90,kit:repeat(count,i=>note(i%accent?42:36,i*step,1,i%accent?55:112))});
add('elige-metro','Elegir tempo y compás',
 'El tempo cambia la velocidad. El compás agrupa pulsos. Prueba cuatro apoyos para caminar, tres para balancearte o dos grupos de tres corcheas para mecerte.',
 'Cuenta 1 y 2 y 3 y en 3/4 y 1 2 3 · 4 5 6 en 6/8. Mantén los BPM y cambia de compás. Después sube de 90 a 120 BPM.',
 '¿Qué diferencia estos dos ejemplos de seis corcheas?', 'Los acentos','La cantidad de corcheas',
 'En 3/4 se agrupan de dos en dos. En 6/8 se agrupan de tres en tres. Aquí los BPM miden negras.',
 [pulse('4/4',4,4,2,8,2),pulse('3/4',3,4,2,6,2),pulse('6/8',6,8,2,6,3)]);
const ticks=repeat(8,i=>note(i%4?42:36,4*i,1,65));
add('elige-ritmo','Decisiones rítmicas',
 'El silencio deja sitio al primer sonido. Una entrada anticipada prepara el apoyo. Si la retrasas, el pulso se oye primero.',
 'Cuenta cuatro pulsos con Drums. Canta el primer sonido de Melody. Compara dónde cae respecto al segundo compás y cuál recibe el acento.',
 '¿Dónde entra la anacrusa de este ejemplo?', 'En la última «y» del cuatro','En el segundo uno',
 'La nota suave ocupa la última corchea del primer compás. El acento llega en el siguiente uno.',
 [[16],[14,16],[18]].map((times,i)=>({...melody(['Do en el uno','Sol antes de Do','Do retrasado'][i],times.map(t=>t===14?note(67,t,2,58):note(72,t,6,106)),'major',80),bars:2,kit:ticks})));
add('elige-tono','Elegir tonalidad y registro',
 'La tónica es el centro. Mayor y menor cambian las distancias. Una octava cambia el registro sin cambiar los nombres de las notas.',
 'Compara Do mayor con Do menor. Luego mueve la tónica de Do a Sol. Canta la frase y prueba otra octava si te queda incómoda.',
 '¿Qué conserva una frase al subir una octava?', 'Los nombres de las notas','Las frecuencias originales',
 'Al subir doce semitonos, cada frecuencia se duplica. Elige un registro que la voz o el instrumento puedan interpretar.',
 [melody('Mayor',line(60,64,67,60)),melody('Menor',line(60,63,67,60),'minor')]);
add('elige-frase','Construir una melodía',
 'Puedes empezar lejos de la tónica. Repetir la primera nota fija el ritmo y un paso pequeño da dirección al final.',
 'Empieza en Mi, repítelo y baja a Re. Compara dejar el final en Si con volver a Do. Sostén la última nota al cantar.',
 '¿Qué cambia entre los finales?', 'La nota de llegada','La primera nota',
 'En Do mayor, Si suele pedir continuación y Do ofrece reposo. Las dos frases empiezan en Mi.',
 [59,60].map((p,i)=>melody(i?'Llegada':'Pregunta',[note(64,0,2),note(64,2,2),note(62,4,4),note(p,8,8)])));
add('elige-color','Introducción a las emociones',
 'La tercera da color al acorde. El registro y la articulación también influyen. Una escala por sí sola no impone una emoción.',
 'Compara alegre y triste al mismo tempo. Después escucha qué cambia al bajar o subir una octava. ¿Coincide tu impresión con la etiqueta?',
 '¿Qué cambia entre las dos primeras versiones?', 'La tercera','La tónica',
 'Mi baja a Mi♭ mientras Do y Sol permanecen. Las etiquetas son propuestas de escucha.',
 ['Alegre','Triste','Oscura','Luminosa'].map((label,i)=>({label,bpm:94,mode:i===1||i===2?'minor':'major',pad:[60,i===1||i===2?63:64,67].map(p=>note(p+[0,0,-12,12][i],0,16))})));
function piece(label,minor=false,bpm=104){
 const third=minor?63:64,sixth=minor?68:69;
 return {label,bpm,bars:4,mode:minor?'harmMinor':'major',
  kit:repeat(4,i=>repeat(4,j=>note(j%2?38:36,i*16+j*4,1,j%2?78:97))),
  bass:repeat(4,i=>note([48,41,43,48][i],i*16,14)),
  pad:repeat(4,i=>[[60,third,67],[53,sixth-12,60],[55,59,62],[60,third,67]][i].map(p=>note(p,i*16,16,55))),
  notes:line(72,third+12,79,0,77,sixth+12,79,77,74,77,74,71,72,0,67,72)}
}
add('elige-capas','Relación entre instrumentos',
 'Drums marca el pulso. Bass sostiene la nota grave. Pad toca los acordes (Chords) y Melody lleva la frase que puedes cantar.',
 'Compara Drums + Bass con Base + Melody. En los ejemplos de cuatro compases, aísla Pad y canta sobre la versión sin Melody.',
 'En el arreglo de cuatro compases, ¿qué pista toca varias notas a la vez?', 'Pad','Bass',
 'En el primer compás en C, Pad toca Do, Mi y Sol a la vez. Bass sostiene un Do grave. Juntos dan contexto a Melody.',
 [piece('Con Melody'),{...piece('Sin Melody'),notes:null}]);
add('elige-idea','Composición con intención',
 'Elige si buscas una llegada luminosa o con más tensión. Las cuatro pistas comparten ritmo y forma para que distingas el color.',
 'Elige una versión y una tónica. Ajusta el tempo, escucha las capas y lleva Todo al arreglo. Cambia solo el final de Melody en el Piano Roll.',
 'En Do menor armónica, ¿qué nota empuja hacia Do en el compás 3?', 'Si natural','Si bemol',
 'Si natural queda a un semitono de Do. Escucha el paso del tercer al cuarto compás y justifica tu elección.',
 [piece('Mayor',false,174),piece('Menor armónica',true,174)]);
// Keep saved option indices intact. Each guide specifies its own presentation order.
const guides={
 'elige-metro':{
  order:[1,2,0,3,4],
  extra:[pulse('2/4',2,4,2,4,2),pulse('12/8',12,8,2,12,3)],
  title:'¿Tres pasos o dos balanceos?',
  intro:'El tempo indica velocidad. El compás agrupa el tiempo. Arriba lees cuántas unidades caben y abajo qué figura se cuenta. Un 4 indica negras y un 8, corcheas.',
  steps:['Cuenta 1 y 2 y 3 y en 3/4. El Kick (bombo) cae en las corcheas 1, 3 y 5. En 6/8 cae en 1 y 4. Balancea el cuerpo dos veces mientras cuentas seis.',
   'Usa 60 BPM y luego 120. La negra pasa de un segundo a medio segundo. A igual tempo, escucha dos pasos en 2/4, cuatro en 4/4 y cuatro grupos de tres en 12/8.',
   'La métrica simple divide cada pulso en dos y la compuesta en tres. En 6/8 solemos sentir dos negras con puntillo. Aquí el reloj del DAW siempre mide negras.'],
  terms:'Pulso es el latido regular. El acento da más peso a un golpe. Una corchea dura media negra. En 4/4 se llama backbeat al énfasis típico en 2 y 4. Contar seis sonidos por sí solo no identifica el compás.',
  check:['¿Qué se mantiene al pasar de 3/4 a 6/8 a igual tempo de negra?',['El número de apoyos','La duración del compás','La posición de cada Kick'],1,'En ambos caben seis corcheas. Cambias 2 + 2 + 2 por 3 + 3.']
 },
 'elige-ritmo':{
  order:[3,4,5,0,1,2],
  extra:[14,16,18].map((t,i)=>({...melody(['Antes · anacrúsico','En el uno · tético','Después · acéfalo'][i],[note(67,t,2,58),note(72,t+2,6,106)],'major',60),kit:ticks,bars:2})),
  title:'¿Dónde entra Sol respecto al segundo uno?',
  intro:'Cuenta «1 y 2 y 3 y 4 y». Cada «y» divide una negra por la mitad. La última todavía pertenece al primer compás. Marca con el pie el primer pulso de cada compás.',
  steps:['A 60 BPM canta Sol suave en la última «y» y Do al pisar el uno siguiente. La primera nota prepara la llegada. Esa entrada es anacrúsica.',
   'En la entrada tética, canta Sol al pisar el uno y Do en la «y» siguiente. En la acéfala, deja pasar el uno en silencio, canta Sol en su «y» y Do en el dos.',
   'En Do mayor, Sol y Do son los grados 5 y 1. La melodía elige las alturas, el ritmo sitúa los ataques y la dinámica decide su intensidad. Prueba las tres entradas con las mismas dos notas.'],
  terms:'En 4/4 el uno suele tener más peso y el tres un apoyo secundario. Una síncopa destaca una posición débil, por ejemplo prolongándola sobre un apoyo. En contratiempo tocas en la parte débil y callas en la fuerte. Un motivo rítmico es una idea breve. Un ostinato repite un patrón.',
  check:['A 60 BPM, ¿cuánto separa la última «y» del siguiente uno?',['Medio segundo','Un segundo','Dos segundos'],0,'Una corchea dura media negra. El compás sigue a la misma velocidad.']
 },
 'elige-tono':{
  extra:[{...melody('Escala mayor',line(60,62,64,65,67,69,71,72)),bars:2}],
  title:'¿Dónde descansa la frase y dónde la cantas mejor?',
  intro:'La tónica es el centro de la música. El registro indica si cantas grave o agudo. Puedes cambiar de octava sin cambiar de tonalidad.',
  steps:['Elige Mayor y C. Canta Do–Mi–Sol–Do. En Menor cambia Mi por Mi♭. El centro sigue siendo Do.',
   'Vuelve a Mayor y cambia Tónica a G. Obtienes Sol–Si–Re–Sol. Has transportado la frase siete semitonos. En Escala mayor comprueba el Fa♯ de Sol mayor.',
   'Compara Octava −1, Original y +1. Cada salto equivale a doce semitonos. Busca una zona donde alcances ambos extremos sin forzar.'],
  terms:'En Do mayor, I–ii–iii–IV–V–vi–vii° da C–Dm–Em–F–G–Am–B°. En Sol mayor da G–Am–Bm–C–D–Em–F♯°. La función de V pasa de G a D. Voz de pecho, voz de cabeza y falsete describen formas de usar la voz, no octavas fijas.',
  check:['Si subes Do–Mi–Sol una octava, ¿qué cambia?',['La tónica','La calidad del acorde','El registro'],2,'Sigue siendo Do mayor. Las tres alturas suben doce semitonos.']
 },
 'elige-color':{
  title:'¿Puedes reconocer un acorde cambiando una sola tecla?',
  intro:'Mantén Do y Sol. Escucha primero Mi, a cuatro semitonos de Do. Luego baja a Mi♭, a tres. La fundamental y la quinta siguen en su sitio.',
  steps:['Compara Alegre y Triste con la misma octava. Do–Mi–Sol suma 4 + 3 semitonos. Do–Mi♭–Sol suma 3 + 4. La tercera decide si esta tríada es mayor o menor.',
   'Repite ambas en Octava −1 y luego en +1. Escucha si el grave parece más denso o el agudo más ligero. Oscura y Luminosa ya desplazan el registro de partida.',
   'Describe la sensación antes de mirar el nombre. La velocidad, el timbre y la articulación también influyen. Las etiquetas expresan posibilidades.'],
  terms:'Mayor usa 1–3–5, menor 1–♭3–5, disminuida 1–♭3–♭5 y aumentada 1–3–♯5. Para reconocer otros colores más adelante, sus2 y sus4 sustituyen la tercera por 2 o 4. Cmaj7 añade 7 a C, Cm7 añade ♭7 a Cm y C7 añade ♭7 a C.',
  check:['Do–Mi–Sol pasa a Do–Mi♭–Sol. ¿Qué ocurrió?',['Cambió la quinta','Pasó de mayor a menor','Cambió la raíz'],1,'Mi baja un semitono. Do y Sol permanecen iguales.']
 },
 'elige-capas':{
  order:[2,3,0,1],
  extra:[false,true].map(withVoice=>({label:withVoice?'Base + Melody':'Drums + Bass',mode:'major',bpm:100,
   kit:repeat(4,i=>note(i%2?38:36,i*4,1)),bass:[48,48,43,43].map((p,i)=>note(p,i*4,4)),
   notes:withVoice?[64,67,67,64].map((p,i)=>note(p,i*4,4)):null})),
  title:'¿Qué se añade sin cambiar la base?',
  intro:'En Do mayor y 4/4, marca cuatro pulsos con el pie. Cada nota de Bass ocupa una negra. La voz superior puede moverse aunque la nota grave se repita.',
  steps:['Escucha Drums + Bass y canta Do–Do–Sol–Sol. Kick y Snare sostienen la cuenta. Aísla Bass para seguir la línea grave.',
   'Vuelve a Todo y elige Base + Melody. Tararea Mi–Sol–Sol–Mi. En el tercer pulso coinciden dos Sol en distintas octavas. Intenta seguir los dos recorridos.',
   'Prueba el arreglo de cuatro compases con y sin Melody. Aísla Pad. Un piano o una guitarra podrían tocar esos acordes mientras la voz principal lleva la frase. Una flauta podría contestarle con una contramelodía.'],
  terms:'La melodía es la línea que reconoces y el acompañamiento la sostiene. La armonía relaciona notas simultáneas y acordes. Unísono significa la misma altura. A distancia de octava se repite el nombre en otro registro. La textura surge al combinar capas. Para dejar espacio, decide el registro, las frecuencias, el momento de entrada, la intensidad, el timbre y la función de cada instrumento.',
  check:['¿Qué hace Bass en Base + Melody?',['Sostiene la base con notas graves','Sustituye a Drums','Lleva la melodía principal'],0,'Do–Do–Sol–Sol sigue igual al añadir la línea superior.']
 },
 'elige-frase':{
  order:[2,3,0,1],
  extra:[59,60].map((p,i)=>({...melody(i?'Final en Do':'Final en Si',[note(64,0,4),note(64,4,4),note(62,8,4),note(p,16,8)]),bars:2})),
  title:'¿Pregunta o llegada?',
  intro:'En Do mayor, Mi es el grado 3, Re el 2, Si el 7 y Do el 1. Una frase puede comenzar en Mi y encontrar su reposo en otra nota.',
  steps:['Elige Final en Si. Canta Mi en el uno, Mi en el dos y Re en el tres. Deja vacío el cuatro. Sostén Si durante dos pulsos del compás siguiente.',
   'Prueba Final en Do sin mover los ataques. Repite Mi–Mi–Re y canta Do en lugar de Si. Compara qué final te invita a continuar.',
   'Si3 queda un semitono debajo de Do4. Canta Si–Do para resolver la sensible hacia la tónica. Son notas individuales. En las versiones cortas, los dos Mi caben en un pulso.'],
  terms:'El motivo es una idea breve y la frase le da sentido. Repetir fija una identidad y variar el final crea contraste. El contorno dibuja ascensos, descensos y repeticiones. Una nota de paso enlaza dos alturas. Una nota de reposo ofrece estabilidad en su contexto.',
  check:['¿Qué final suele dar más reposo en Do mayor?',['Mi–Mi–Re–Si','Mi–Mi–Re–Do'],1,'Do es la tónica. El Si deja abierta la posibilidad de subir a Do.']
 },
 'elige-idea':{
  title:'¿Cómo cambias el carácter sin mover las raíces?',
  intro:'La raíz da nombre al acorde. C y Cm comparten Do. Mantén el recorrido Do–Fa–Sol–Do y decide qué terceras quieres oír.',
  steps:['Aísla Pad. Compara C–F–G–C con Cm–Fm–G–Cm. Mi baja a Mi♭ y La baja a La♭. Bass mantiene las cuatro raíces.',
   'En el tercer compás, G contiene Sol–Si–Re en ambos recorridos. En Do menor natural sería Gm, con Si♭. La escala de Do menor armónica eleva esa séptima y crea la sensible Si natural.',
   'Aísla Melody. Canta Si4 al final del compás 3 y Do5 al empezar el 4. Vuelve a Todo y escucha V–I en mayor o V–i en menor. En una copia cambia solo el último final y explica qué sensación buscabas.'],
  terms:'Usa silencios para preparar la entrada y dinámica para darle peso. Más adelante podrás variar la nota grave con inversiones, tomar un acorde de otro modo, suspender la tercera, añadir séptimas o cambiar de centro mediante una modulación.',
  check:['¿Qué significa conservar las raíces?',['Mantener todas las notas','Mantener únicamente los BPM','Mantener las fundamentales y variar el color'],2,'Fa–La–Do y Fa–La♭–Do comparten Fa. Cambia la tercera del acorde.']
 }
};
for(const [id,g] of Object.entries(guides))if(g.extra)units.get(id).options.push(...g.extra);
// Composition IDs are stable 1-based catalogue positions.
const phrase=(ps,d=3,v=85)=>line(...ps).map(e=>({...e,d,v}));
add(21,'Alegría y euforia',
 'Los ataques breves dejan huecos para el pulso. Un motivo ascendente puede sugerir esperanza o celebración.',
 'Escucha la subida sostenida. Acorta los ataques y sube el tempo para buscar más energía sin cambiar las alturas.',
 'Al mismo tempo, ¿qué crea más espacio?', 'Notas cortas','Notas largas',
 'Las entradas siguen en los mismos pulsos. El silencio entre ataques hace que cada nota se distinga.',
 [4,1.5].map((d,i)=>melody(i?'Celebración':'Esperanza',phrase([60,64,67,72],d), 'major',112)));
add(11,'Tristeza y nostalgia',
 'Una línea descendente con notas largas puede transmitir calma o melancolía. La altura cambia la cercanía que percibes.',
 'Compara dos registros. Baja el tempo y tararea la frase como una despedida o una respuesta romántica.',
 '¿Qué cambia al bajar doce semitonos?', 'El registro','El modo',
 'La frase conserva el modo menor y el mismo ritmo. Escoge la octava por cómo se oye en contexto.',
 [0,-12].map((x,i)=>melody(i?'Grave':'Medio',phrase([72,70,67,63].map(p=>p+x),4,68),'minor',76)));
add(33,'Oscuridad y tensión',
 'Una segunda menor contra una nota grave sostenida puede producir roce. Con ataques suaves sugiere misterio. Con golpes marcados puede sonar amenazante.',
 'Compara Re y Re♭ sobre Do. Prueba el último ejemplo para transformar el suspenso en agresividad.',
 '¿Qué nota queda más cerca de Do?', 'Re♭','Re',
 'Re♭ está a un semitono. Escucha cómo la intensidad cambia la sensación de miedo sin cambiar ese intervalo.',
 [62,61,61].map((p,i)=>({...melody(['Eólico','Frigio','Frigio acentuado'][i],phrase([60,p,63,60],3,i===2?120:62),i?'phrygian':'minor'),bass:[note(36,0,16,68)]})));
add(79,'Épica y dramatismo',
 'Un aumento gradual de intensidad crea expectativa. El salto final puede convertir esa expectativa en una llegada amplia.',
 'Escucha los mismos cuatro ataques con y sin crecimiento. Prueba a retrasar el último Do en el Arrangement y escucha la liberación.',
 '¿Qué crece en el segundo ejemplo?', 'La velocidad MIDI','Los BPM',
 'Los ataques conservan su posición. La fuerza de cada nota aumenta hacia la octava.',
 [false,true].map(x=>melody(x?'Crecimiento':'Uniforme',line(60,63,67,72).map((e,i)=>({...e,v:x?50+i*22:83})),'minor',88)));
add(83,'Transformación emocional',
 'Conserva el ritmo y cambia el modo. Después cambia solo la velocidad del pulso para separar ambas decisiones.',
 'Compara las versiones al mismo tempo. Escoge una emoción, ajusta el registro y crea un proyecto. Anota qué cambio conservarías y por qué.',
 '¿Cómo comprobar el efecto del modo?', 'Mantener el tempo','Cambiar a la vez el tempo y el modo',
 'Al fijar ritmo y tempo puedes atribuir el cambio de color a las alturas. Repite con Bass y Pad por separado.',
 [piece('Abierta'),piece('Tensa',true)]);
add(23,'Crear desde cero',
 'Para salir del bloqueo, limita primero las alturas y decide el ritmo. Añade una nota cuando puedas cantar el patrón.',
 'Imita el ritmo con una sílaba. Sustituye el tercer ataque por Sol y termina tu propia respuesta en el editor.',
 '¿Qué se mantiene al añadir Sol?', 'El ritmo','Todas las alturas',
 'Una restricción deja una decisión clara. Aquí cambias una altura conservando los cuatro ataques.',
 [60,67].map((p,i)=>melody(i?'Dos notas':'Una nota',[note(60,0,3),note(60,5,2),note(p,8,4),note(60,14,2)])));
add(60,'Movimiento melódico',
 'Un salto abre el registro y los pasos conectan notas. Una nota ajena a la escala puede dirigir el oído a la siguiente.',
 'Sigue el salto Do–Sol. Compara Fa y Fa♯ antes del último Sol. Observa qué nota queda fuera de Do mayor.',
 '¿Qué llegada a Sol recorre un semitono?', 'Fa♯ a Sol','Fa a Sol',
 'El Fa♯ de paso acerca la llegada sin obligar a cambiar de tonalidad.',
 [65,66].map((p,i)=>melody(i?'Cromático':'Diatónico',line(60,67,p,67))));
add(38,'Ritmo y expresión melódica',
 'La repetición hace reconocible el patrón. Pequeños cambios de duración, intensidad y tiempo dan intención a los ataques.',
 'Compara el patrón recto con el expresivo. Escucha el segundo Mi, más suave y ligeramente tarde.',
 '¿Qué se conserva en ambas tomas?', 'El orden de las notas','Todas las duraciones',
 'El segundo Mi se retrasa un cuarto de semicorchea. El último ataque sigue en el cuarto pulso.',
 [melody('Recto',line(60,64,64,67)),melody('Expresivo',[note(60,0,3,99),note(64,4,2),note(64,8.25,1.5,60),note(67,12,4,98)])]);
add(34,'Hooks memorables',
 'Un Hook es la frase que recuerdas. Una segunda línea puede responder en sus huecos y dejar la primera reconocible.',
 'Canta las tres notas iniciales. Activa la respuesta del Bass y comprueba que puedes seguir cantando el motivo.',
 '¿Dónde responde el Bass?', 'En el hueco final','Sobre el primer ataque',
 'La respuesta empieza cuando termina el último Sol. Prueba otra nota final sin cambiar el ritmo.',
 [false,true].map(x=>({...melody(x?'Con respuesta':'Motivo',[note(60,0,2),note(64,2,2),note(67,4,4)]),bass:x?[note(52,8,3),note(48,12,4)]:null})));
add(81,'Diagnóstico melódico',
 'Si todo se repite puede faltar dirección. Si todo cambia puede faltar identidad. Una frase abierta también puede ser deliberada.',
 'Compara la repetición, los saltos dispersos y la pregunta. Elige un cierre y explica qué conservaste.',
 '¿Qué devuelve la última versión a Do?', 'La nota final','Un cambio de BPM',
 'La pregunta llega a Si. La respuesta conserva los tres primeros ataques y descansa en Do.',
 [[60,60,60,60],[60,79,53,71],[60,64,67,71],[60,64,67,72]].map((a,i)=>melody(['Repetición','Dispersa','Pregunta','Cierre'][i],line(...a))));

// Short 4/4 studies. A cue is attached to its onset in sixteenths.
const barsOf=(count,fn,steps=16)=>repeat(count,i=>fn(i).map(e=>({...e,s:e.s+steps*i})));
const chords={C:[60,64,67],Am:[57,60,64],F:[53,57,60],G:[55,59,62],Em:[52,55,59],Dm:[50,53,57]};
const bed=(symbols,span=16)=>symbols.flatMap((c,i)=>chords[c].map(p=>note(p,span*i,span,57)));
const low=ps=>ps.map((p,i)=>note(p,16*i,14,79));
const beat=n=>barsOf(n,()=>[note(36,0,1,97),note(38,4,1),note(36,8,1,97),note(38,12,1)]);
const cues=(texts,span=16)=>texts.map((text,i)=>[i*span,text]);
const study=(label,bars,parts,guide,bpm=96)=>({label,bars,bpm,mode:'major',...parts,guide});
const group=(ids,name)=>ids.forEach(id=>units.get(id).group=name);

add(14,'Armonizar una melodía',
 'Escucha primero la nota del pulso 1. Mi encaja en C (Do, Mi, Sol) y en Am (La, Do, Mi). Fa encaja en F. Prueba ambos caminos.',
 'Aísla Melody y canta Mi y Fa al inicio de cada compás. Vuelve a Todo. Compara qué cambia debajo del mismo Mi.',
 '¿Qué nota del primer pulso pertenece tanto a C como a Am?', 'Mi','Sol',
 'Mi es la tercera de C y la quinta de Am. Sol pertenece a C y queda fuera de la tríada de Am.',
 ['C','Am'].map(c=>study(c+' → F',2,{pad:bed([c,'F']),notes:line(76,74,72,76,77,76,72,69)},cues([c+' · Mi en 1','F · Fa en 1']))));
add(32,'Componer sobre acordes',
 'Al pasar de C a F puedes sostener Do, una nota común. Otra opción es apoyar Sol sobre F y resolver por paso a Fa.',
 'Aísla Pad. Vuelve a Todo y canta el primer pulso del compás 2. En la segunda versión espera un pulso para llegar a Fa.',
 'Sobre F, ¿qué movimiento resuelve el roce?', 'Sol a Fa','Mantener la nota Do',
 'Sol está fuera de la tríada de F. Al bajar a Fa llegas a su fundamental. Do ya pertenece a los dos acordes.',
 [false,true].map(x=>study(x?'Tensión y llegada':'Nota común',2,{pad:bed(['C','F']),notes:[note(76,0,4),note(72,4,x?12:28),...(x?[note(79,16,4),note(77,20,12)]:[])]},cues(['C · Mi y Do',x?'F · Sol → Fa':'F · continúa Do']))));
add(16,'Construcción del Bass',
 'La fundamental da nombre al acorde. En una inversión suena otra nota del acorde en el grave. C/E significa Do mayor con Mi en Bass.',
 'Compara Do–Fa con Mi–Fa. En Conexión, Re y Mi unen Do con Fa. Escucha Bass aislado y prueba el registro una octava arriba.',
 '¿Qué versión deja un semitono entre las dos entradas de Bass en el pulso 1?', 'C/E → F','C → F',
 'Mi3 a Fa3 es un paso de un semitono. Do3 a Fa3 recorre cinco. Pad conserva las mismas notas.',
 [[note(48,0,16)],[note(52,0,16)],[note(48,0,8),note(50,8,4),note(52,12,4)]].map((a,i)=>study(['Fundamental','Inversión','Conexión'][i],2,{bass:[...a,note(53,16,16)],pad:bed(['C','F'])},cues([['C · Do','C/E · Mi','C · Do Re Mi'][i],'F · Fa']))));
add(29,'Integración instrumental',
 'Kick da el ataque grave en 1 y 3. Snare responde en 2 y 4. Pad sostiene los acordes y Melody ocupa el registro agudo.',
 'Compara Bass con Kick y después media pulsación más tarde. Aísla Drums para contar. Decide si buscas un golpe conjunto o una respuesta.',
 '¿Qué se desplaza en Respuesta?', 'Bass','Kick',
 'Los dos golpes de Kick quedan fijos. Bass espera una corchea. Escucha el hueco antes del grave.',
 [0,2].map(d=>study(d?'Respuesta':'Al unísono rítmico',2,{kit:beat(2),bass:barsOf(2,i=>[note(48+5*i,d,5),note(48+5*i,8+d,5)]),pad:bed(['C','F']),notes:line(72,0,76,74,77,0,72,69)},cues(['C · Kick en 1 y 3','F · Kick en 1 y 3']))));
add(39,'Ritmo y diagnóstico armónico',
 'Ritmo armónico es la frecuencia de cambio de acorde. Más cambios pueden llenar un hueco o competir con una nota larga.',
 'Escucha el final del compás 2. En Conflicto, Fa roza con Mi en Pad. En Reparación cambia ese acorde a Dm. Inserta la versión elegida y edita un solo cambio.',
 '¿Qué corrige el roce sin reducir el número de cambios?', 'Sustituir C por Dm','Duplicar la velocidad',
 'Dm contiene el Fa de Melody. Los cambios continúan cada dos pulsos. También puedes conservar el roce como tensión intencional.',
 [['C','F','G','C'],['C','Am','F','C','G','Em','Am','C'],['C','Am','F','Dm','G','Em','Am','C']].map((a,i)=>{
  const span=64/a.length;
  return study(['Un acorde por compás','Conflicto','Reparación'][i],4,{kit:beat(4),pad:bed(a,span),bass:a.map((c,j)=>note(chords[c][0]-12,j*span,span-1)),notes:[76,77,79,72].map((p,j)=>note(p,j*16,16))},cues(a,span))
 }));
group([14,32,16,29,39],'Armonía aplicada');

add(5,'De la voz al MIDI',
 'Escucha sin mirar, tararea tres notas y reproduce el contorno en el Piano Roll. Es transcripción manual con una guía instrumental.',
 'Usa como referencia la primera nota indicada. Canta el final antes de responder. Después compara las filas, mueve la tónica y elige una octava cómoda para tu voz.',
 '¿El último salto del dictado sube o baja?', 'Baja','Sube',
 'En C escuchaste Do–Mi–Re. Desde Mi retrocedes dos semitonos. Inserta Melody y comprueba las tres alturas con tu voz.',
 [study('Dictado',1,{notes:[note(60,0,4),note(64,4,4),note(62,8,7)]},[[0,'Tararea'],[8,'Canta el final']],84)]);
add(7,'Prosodia musical',
 'El acento de «camino» cae en MI. Puedes reforzarlo con duración e intensidad. El silencio final deja una respiración.',
 'Canta «ca-MI-no» con cada versión. Conserva las alturas. Prueba a respirar en el cuarto pulso antes de repetir.',
 '¿Qué sílaba alargas para respetar la palabra?', 'MI','ca',
 'En la segunda versión MI ocupa dos pulsos y recibe más intensidad. Queda un pulso entero para tomar aire.',
 [false,true].map(x=>study(x?'ca-MI-no':'CA-mi-no',1,{notes:[note(60,0,x?2:8,x?63:108),note(64,x?2:8,x?8:2,x?108:63),note(62,10,2,64)]},[[0,'ca'],[x?2:8,'mi'],[10,'no'],[12,'Respira']],82)));
const sung=line(64,64,62,0,65,64,60,0,67,72,69,67,67,72,69,67);
const backing=bed(['C','F','G','C']);
add(19,'Melodías vocales',
 'Un verso puede moverse en pocas notas. El estribillo puede elevar el registro y repetir un Hook. La línea MIDI sirve de guía para cantar.',
 'Canta los dos primeros compases y respira en los huecos. Repite el Hook de los compases 3 y 4. Compara con y sin acordes.',
 '¿Qué identifica al estribillo aquí?', 'Sol–Do–La–Sol repetido','Un cambio de tempo',
 'El motivo aparece dos veces sobre acordes distintos. Quita Pad para comprobar que la frase mantiene su identidad.',
 [false,true].map(x=>study(x?'Con acompañamiento':'Voz guía',4,{notes:sung,pad:x?backing:null},cues(['Verso','Verso · respira','Hook','Repite el Hook']))));
add(54,'Arreglos vocales',
 'Melody guía la voz principal. Pad representa el coro con una línea inferior. Canta una parte mientras escuchas la otra.',
 'Aísla Pad en Coro. En el compás 3 la voz principal sube de Sol a Do mientras la segunda baja de Mi a Re. Lleva las cuatro pistas al arreglo y cambia la última respuesta.',
 '¿Dónde entra el coro en la versión final?', 'En el compás 3','En el primer pulso del verso',
 'La segunda voz reserva el contraste para el estribillo. Prueba el movimiento contrario y después escucha ambas voces sobre Bass.',
 [false,true].map(x=>study(x?'Coro':'Solista',4,{kit:beat(4),bass:low([48,41,43,48]),notes:sung,pad:x?line(64,62,65,62,64,67,65,64).map(e=>({...e,s:e.s+32,v:58})):null},cues(['Verso','Respira',x?'Entra el coro':'Solista','Cierre']))));
group([5,7,19,54],'Composición vocal');

// Arrangement keeps a separate namespace from numerically identical composition lessons.
function form(label,sections,options={}){
 const tracks={kit:[],bass:[],pad:[],notes:[]},guide=[];
 sections.forEach(([name,layers],i)=>{
  const start=16*i,ending=options.end&&i===sections.length-1;
  const push=(key,a)=>tracks[key].push(...a.map(e=>({...e,s:e.s+start})));
  guide.push([start,name+' · '+layers.length+' capas']);
  if(layers.includes('D'))push('kit',ending?[note(36,0,1,110)]:beat(1));
  if(layers.includes('B'))push('bass',[note(48,0,ending?16:12)]);
  if(layers.includes('P'))push('pad',bed(['C']));
  if(layers.includes('M'))push('notes',ending?[note(72,0,16)]:line(...(options.change&&i===2?[76,74,72,79]:[72,76,79,0])));
  if(options.pause&&i===1)for(const a of Object.values(tracks)){
   while(a.at(-1)?.s>=start+12)a.pop();
   const last=a.at(-1);
   if(last&&last.s>=start)last.d=Math.min(last.d,start+12-last.s)
  }
 });
 for(const k of Object.keys(tracks))if(!tracks[k].length)delete tracks[k];
 return study(label,sections.length,tracks,guide,112)
}
const full='DBPM',flat=Array.from({length:4},()=>['Loop',full]);
add('arr:13','Narrativa emocional',
 'Una historia puede crecer, tomar aire y llegar al máximo. Sigue las entradas sobre una misma armonía. La cantidad de capas orienta la escucha, no mide la emoción.',
 'Compara la línea plana y el arco. Canta el motivo y señala cuándo desaparece. Describe qué esperas antes del último compás.',
 '¿Dónde está el descanso del arco tras el crecimiento?', 'Compás 3','Compás 4',
 'En 3 queda Pad solo. Al volver Drums, Bass y Melody juntos en 4 la llegada destaca.',
 [form('Plano',flat),form('Arco',[['Inicio','PM'],['Subida','DPM'],['Aire','P'],['Llegada',full]])]);
add('arr:11','Densidad y contraste',
 'Dos registros pueden repartirse el primer plano. Deja espacio quitando una capa antes de añadir otra.',
 'Localiza el hueco de Melody en 2. En 3 desaparece Bass y vuelve la línea aguda. Aísla cada pista y compara con el bloque lleno.',
 '¿Qué capa grave sale en el compás 3?', 'Bass','Melody',
 'Kick sigue en Drums. Es Bass el que deja libre el registro grave hasta la vuelta del compás 4.',
 [form('Lleno',flat),form('Relevo',[['Juntos',full],['Graves','DBP'],['Agudos','DPM'],['Juntos',full]])]);
add('arr:18','Transiciones musicales',
 'El silencio puede preparar una entrada. Mantener el pulso mental durante el hueco une ambas secciones.',
 'Cuenta el cuarto pulso del segundo compás en voz alta. Compara el paso directo con el corte. Sigue el regreso de Kick en el uno de 3.',
 '¿Cuánto dura el corte antes del regreso?', 'Un pulso','Un compás',
 'Las capas se detienen en el cuarto pulso. El compás 3 llega a tiempo y conserva los BPM.',
 ['Directo','Corte'].map((label,i)=>form(label,[['Base','DBP'],['Preparación','DBP'],['Llegada',full],['Continúa',full]],{pause:i===1})));
add('arr:46','Desarrollo completo',
 'Conserva un motivo, cambia la respuesta y reserva un gesto para cerrar. Así se distingue una forma terminada de un loop.',
 'Compara los compases 1 y 3 de Desarrollo. Inserta las cuatro pistas. Edita la respuesta y prueba el final con el loop desactivado.',
 '¿Qué marca el cierre del último compás?', 'Do largo y un solo Kick','Repetir los cuatro golpes',
 'La variación conserva las alturas de partida. La última llegada sostiene Do y evita reiniciar el patrón de Drums.',
 [form('Loop',flat),form('Desarrollo',[['Motivo',full],['Pausa','BP'],['Variación',full],['Final',full]],{change:true,end:true})]);
group(['arr:13','arr:11','arr:18','arr:46'],'Arrangement');


// Timbre and style labs. Patch identifiers select fixed native recipes in academySet.
const phraseLab=(label,tone,tip,notes=line(60,64,67,72))=>({
 ...study(label,1,{notes},[[0,tip]]),tones:{Melody:tone},compare:true
});
add('sound:13','Psicología del timbre',
 'Escucha la misma frase a volumen compensado. El filtro quita agudos, la forma de onda cambia los armónicos y Drive añade aspereza. Las asociaciones emocionales dependen del contexto.',
 'Compara Cálido y Oscuro. Ahora pasa de Brillante a Agresivo. Inserta tu favorito y cambia F1 Cutoff en Vigilio Synth.',
 '¿Qué control reduce los agudos de un filtro paso bajo?', 'Bajar Cutoff','Subir el tempo',
 'Un corte más bajo deja pasar menos agudos. La melodía y sus pulsos siguen iguales.',
 [phraseLab('Cálido','warm','Triángulo · corte medio'),phraseLab('Frío','ice','Pulso · resonancia alta'),phraseLab('Oscuro','dark','Filtro cerrado'),phraseLab('Brillante','shine','Saw · filtro abierto'),phraseLab('Agresivo','edge','Saw · Drive alto')]);
add('sound:50','Sonidos melódicos emocionales',
 'Attack define la entrada. Decay y Sustain deciden cuánto queda después del ataque. Release une o separa los finales.',
 'Alterna Pad y Pluck. Compara cómo se sostiene Lead frente a Keys. Copia el motivo y ajusta Attack sin editar el MIDI.',
 '¿Qué versión se desvanece pronto aunque mantengas la tecla?', 'Pluck','Pad',
 'Pluck tiene caída corta y poco Sustain. Pad entra despacio y mantiene el cuerpo.',
 [phraseLab('Pad','cloud','Entrada gradual · cola larga'),phraseLab('Lead','shine','Ataque rápido · cuerpo sostenido'),phraseLab('Pluck','pluck','Caída corta · poco Sustain'),phraseLab('Keys','keys','Ataque definido · caída intermedia')]);
add('sound:46','Bass y texturas',
 'Compara el centro del grave con el movimiento de dos voces ligeramente desafinadas. Una capa alta sostenida puede dar sensación de profundidad.',
 'Compara Sub y Reese. En Ambiente, alterna Bass y Todo. Decide cuánto espacio necesita la capa alta para dejar reconocible el grave.',
 '¿Qué añade Ambiente frente a Reese?', 'Un Pad sostenido','Otra fundamental de Bass',
 'El Bass mantiene las mismas notas y el mismo patch. Pad crea una segunda distancia de escucha.',
 ['Sub','Reese','Ambiente'].map((t,i)=>({...study(t,2,{bass:low([36,41]),pad:i===2?bed(['C','F']):null},cues(['Do grave','Fa grave'])),tones:{Bass:i?'reese':'pure',Pad:'cloud'},compare:true})));
add('sound:57','Evolución e identidad sonora',
 'La modulación repite un gesto con un LFO. Una envolvente lo inicia con cada nota. Una automatización dibujada en el arreglo puede recorrer toda la frase una sola vez.',
 'Compara el filtro fijo, el ciclo y el ataque más ciclo. Inserta el último. En Arrangement automatiza F1 Cutoff de 35 a 65 durante dos compases. Guarda una variación con otro ritmo de LFO.',
 '¿Cómo abrirías el filtro una sola vez a lo largo de varias notas?', 'Con una curva en Arrangement','Reiniciando el LFO en cada nota',
 'El LFO aporta la pulsación y ENV 2 el acento. Dibuja la apertura global sobre ambos para diseñar tu firma.',
 ['Fijo','Ciclo','Ataque y ciclo'].map((t,i)=>({...study(t,2,{notes:low([60,67])},cues(['Do · mantén','Sol · nuevo ataque'])),tones:{Melody:['still','wave','signature'][i]},compare:true})));
group(['sound:13','sound:50','sound:46','sound:57'],'Sound Design');

// Two bars, sixteenth offsets. These are listening exercises, not genre definitions.
const even=(n,gap,start=0)=>Array.from({length:n},(_,i)=>start+gap*i);
const four=[0,4,8,12],off=[2,6,10,14],eighth=even(8,2);
function groove(k,s,h=eighth){
 return [[36,k,106],[38,s,95],[42,h,60]].flatMap(([p,hits,v])=>hits.map((t,i)=>note(p,t,.75,v-(i%2)*9)))
}
function style(label,bpm,tip,k,s,h,starts,top,voice='keys',bass='pure',extra={}){
 const kit=barsOf(2,()=>groove(k,s,h));
 const bottom=barsOf(2,j=>starts.map((t,i)=>note(j?41:36,t,Math.min(3,(starts[i+1]??16)-t),88)));
 const notes=barsOf(2,j=>top.map(([t,p,d=1.5])=>note(p+5*j,t,d)));
 return {...study(label,2,{kit,bass:bottom,notes,...extra},[[0,tip]],bpm),tones:{Bass:bass,Melody:voice,Pad:'cloud'}}
}
const hook=[[0,60,3],[4,64,2],[7,67,3],[12,72,3]],stabs=off.map(t=>[t,67,1]);
const dnb=style('Dancefloor',174,'Kick en 1 y tras el 3',[0,10],[4,12],eighth,[0,6,10],hook,'shine','reese');
const liquid=style('Liquid',174,'Acordes largos y ataques suaves',[0,10],[4,12],eighth,[0,10],[[2,64,4],[8,67,6]],'keys','pure',{pad:bed(['C','F'])});
const half=style('Halftime',170,'Snare en el tercer pulso',[0,10],[8],off,[0,10],[[0,60,6],[10,67,4]],'dark','reese');
add('prod:31','Drum & Bass',
 'A 174 BPM escucha la misma caja en 2 y 4. El movimiento del Bass y el espacio de Melody pueden cambiar el carácter del break.',
 'Aísla Drums y cuenta la caja. Compara el Pad de Liquid, el Lead de Dancefloor, el Bass móvil de Neurofunk y las respuestas cortas de Jump Up.',
 '¿Qué se mantiene en las cuatro pruebas?', 'La caja en 2 y 4','La duración de cada Bass',
 'Mantener la caja permite escuchar cómo cambia el diálogo entre grave y melodía.',
 [dnb,liquid,style('Neurofunk',174,'Filtro móvil y cortes',[0,10],[4,12],even(16,1),[0,3,6,9,11,14],[[5,67],[13,64]],'edge','signature'),
 style('Jump Up',174,'Frases cortas y respuesta',[0,10],[4,12],off,[0,2,8,10],[[4,72],[12,67]],'ice','wave')]);
add('prod:32','Bass Music',
 'El golpe en 3 deja sitio para respuestas de Bass. Escucha el ciclo de Dubstep, la repetición de Riddim, el ataque de Brostep y el espacio de Halftime.',
 'Cuenta cuatro pulsos por compás. Canta los huecos entre ataques. Mantén los BPM al comparar y luego prueba el tempo sugerido de cada variante.',
 '¿Qué sostiene la sensación a medio tiempo aquí?', 'Una caja principal en 3','Una caja en cada pulso',
 'El patrón deja dos pulsos antes de la caja. Halftime puede sentirse lento incluso a 170 BPM.',
 [style('Dubstep',140,'Oscilación de filtro',[0,11],[8],eighth,[0,5,11],[[6,67],[13,64]],'pluck','wave'),
 style('Riddim',140,'Célula repetida',[0,8],[8],off,four,stabs,'edge','reese'),
 style('Brostep',140,'Ataques y respuestas',[0,6,11],[8],even(16,1),[0,6,10,13],[[3,72],[9,67],[14,64]],'edge','signature'),half]);
add('prod:23','Música electrónica bailable',
 'Un Kick por pulso da continuidad. El contratiempo cae entre dos golpes. Elige cuánto movimiento dejar entre Kick y Bass.',
 'En el taller nativo baja Bass en cada Kick y compara el rebote. Aísla Drums. Compara el contratiempo de House con la síncopa de Tech House y la subdivisión continua de Techno. Escucha Bass aparte.',
 '¿Qué permanece fijo en estas versiones?', 'Cuatro Kicks por compás','Los ataques de Bass',
 'Kick cae en cada negra. El resto de las capas puede empujar el ritmo desde los huecos.',
 [style('House',124,'Hi-Hat entre pulsos',four,[4,12],off,off,stabs),
 style('Tech House',128,'Bass sincopado',four,[4,12],[2,5,6,10,13,14],[2,5,9,14],[[3,67],[11,64]],'pluck'),
 style('Techno',136,'Pulso y subdivisión',four,[],even(16,1),eighth,[[0,60,6],[8,60,6]],'still','reese')]);
add('prod:19','Electrónica melódica',
 'Un arpegio separa las notas de un acorde. Una capa sostenida deja crecer la armonía y los acordes cortados dibujan su propio ritmo.',
 'Prueba Chorus solo en Pad y comprueba en mono si mantiene el centro. Compara el arpegio de Trance, la apertura de Progressive y los cortes de Future Bass. Observa en Pad cuánto dura cada bloque.',
 '¿Qué ejemplo corta el Pad en varios ataques por compás?', 'Future Bass','Progressive',
 'Los huecos del Pad son parte del ritmo. El contraste se mantiene al aislar esa pista.',
 [style('Trance',138,'Arpegio de corcheas',four,[4,12],off,off,eighth.map((t,i)=>[t,[60,64,67,72][i%4]]),'pluck'),
 style('Progressive',126,'Pad largo y filtro móvil',four,[4,12],off,[0,8],[[0,60,14]],'wave','pure',{pad:bed(['C','F'])}),
 style('Future Bass',150,'Acordes recortados',[0,6,11],[8],eighth,[0,6,11],hook,'shine','pure',{pad:barsOf(2,j=>[0,6,11].flatMap(t=>chords[j?'F':'C'].map(p=>note(p,t,3,70))))})]);
const dembow=[3,6,11,14];
add('prod:34','Música urbana',
 'Escucha el contraste entre la caja espaciada de Trap y los golpes desplazados del dembow. Los hats rápidos pueden conectar ambos gestos.',
 'Prueba la compresión paralela de Drums sin perder el ataque. Cuenta 1 e y a. En Reguetón localiza la caja justo antes de 2 y en la segunda mitad de 2. Compara Fusión al mismo tempo.',
 '¿Qué toma Fusión del Trap de este ejercicio?', 'La ráfaga final de Hi-Hat','El tempo obligatorio de 140',
 'En la última pulsación caben cuatro hats. Fusión conserva los golpes desplazados del dembow.',
 [style('Trap',140,'Caja en 3 y cierre rápido',[0,7,10],[8],[0,2,4,6,8,10,12,13,14,15],[0,7,10],hook,'pluck'),
 style('Reguetón',94,'Dembow simplificado',four,dembow,off,[0,6,8,14],stabs),
 style('Fusión',98,'Dembow y hats rápidos',four,dembow,[2,6,10,12,13,14,15],[0,6,8,14],stabs,'pluck')]);
const ballad=style('Balada',74,'Sostén y silencios',[0],[8],[0,8],[0],[[0,64,6],[8,67,6]],'keys','pure',{pad:bed(['C','F'])});
add('prod:4','Música popular',
 'Mantén dos acordes y cambia el acompañamiento. Compara un Hook claro de Pop, los ataques de Rock y el espacio de Balada.',
 'Canta el primer motivo. En Rock sigue las corcheas de Bass y en Balada respira con la frase larga. Prueba la misma velocidad.',
 '¿Qué Bass toca corcheas seguidas?', 'Rock','Balada',
 'En Rock hay ocho ataques por compás. Balada deja sitio a la voz con uno solo.',
 [style('Pop',110,'Hook con espacio',[0,8],[4,12],eighth,[0,8],hook),style('Rock',132,'Bass continuo',[0,6,8,10],[4,12],eighth,eighth,hook,'edge','reese'),ballad]);
add('prod:25','Música peruana',
 'Bocetos de ritmo y fraseo en 2/4. Prueba el contratiempo de cumbia peruana, una respuesta eléctrica de chicha y una célula larga–corta–corta de huayno.',
 'Prueba Delay de una corchea sobre Melody y escucha si invade la respuesta. Cuenta dos negras por compás. Canta la respuesta de Chicha y después palmea el Huayno. Son guías MIDI con Synth para probar luego con V-Chicha Guitar o V-Andes Winds.',
 '¿Qué figura abre el Huayno aquí?', 'Corchea y dos semicorcheas','Tres negras',
 'La primera célula ocupa un pulso con proporción 2 + 1 + 1. Hay muchas variantes regionales.',
 ['Cumbia peruana','Chicha','Huayno'].map((t,i)=>({...study(t,2,{
  kit:barsOf(2,()=>groove([0],[4],i===2?[0,2,3,4,6,7]:[2,6]),8),
  bass:barsOf(2,()=>[note(48,0,3),note(43,4,3)],8),
  notes:barsOf(2,j=>(i===2?[[0,67,2],[2,64,1],[3,62,1],[4,60,4]]:i?[[0,67,2],[3,69,1],[5,j?60:72,3]]:[[2,64,2],[6,67,2]]).map(a=>note(a[1],a[0],a[2])),8)
 },cues(['Llamada','Respuesta'],8),i===2?104:98),n:2,tones:{Melody:['keys','edge','pluck'][i]}})));
add('prod:10','Música tropical',
 'Escucha una clave de son 3–2 durante dos compases y compara cuatro pasos de bachata. El Drum Rack representa las funciones rítmicas con sonidos de práctica.',
 'En Slicing corta al inicio del compás 2 y compara el orden 3–2 con 2–3. Aísla Drums en Salsa. Cuenta tres golpes de Snare y después dos. En Bachata escucha el cuarto pulso. En el patrón latino sigue el 3 + 3 + 2 en corcheas.',
 '¿Cuántos golpes tiene la clave completa?', 'Cinco','Tres',
 'En el primer compás toca 1, la segunda mitad de 2 y 4. En el segundo toca 2 y 3.',
 [style('Salsa',164,'Sigue Snare · clave de son',[],[],[],[6,12],stabs,'keys','pure',{kit:[0,6,12,20,24].map(t=>note(38,t,1))}),
 style('Bachata',124,'Apoyo en el cuarto pulso',[0,8],[12],eighth,[0,4,8],hook,'pluck'),
 style('Patrón latino',108,'Tresillo · 3 + 3 + 2',[0,6,12],[4,12],eighth,[0,6,12],stabs)]);
add('prod:26','Música cinematográfica',
 'Orquestar es repartir funciones y registros. Aquí Pad sostiene, Bass da peso y Melody ocupa el registro alto. Son maquetas de Synth para decidir qué tocaría cada sección.',
 'Prueba reverb sobre Pad y deja el grave seco. Sigue la entrada de cada capa. Compara el arco con y sin Drums. En el arreglo asigna el Pad a cuerdas y la respuesta a metales.',
 '¿Qué añade la fusión al clímax?', 'Percusión','Una tonalidad nueva',
 'La armonía se mantiene. El golpe de entrada cambia la escala percibida del clímax.',
 [false,true].map(x=>form(x?'Fusión':'Arco',[['Cuerdas','P'],['Grave','PB'],['Clímax',x?full:'BPM'],['Eco','P']])));
group(['prod:31','prod:32','prod:23','prod:19','prod:34','prod:4','prod:25','prod:10','prod:26'],'Producción por géneros');


const mixScene=(label,tones,tip,levels={})=>({...liquid,label,tones,levels,compare:true,guide:[[0,tip]]});
add('mix:11','Mixing emocional',
 'La calidez puede venir de menos agudos. El brillo acerca los ataques. La saturación puede añadir aspereza. Compara a sonoridad igualada antes de elegir.',
 'Aísla Melody para identificar el color de la fuente y vuelve a Todo. En el taller de saturación de esta clase compara el efecto de procesar la pista.',
 '¿Por qué comparar a sonoridad similar?', 'Para separar color y volumen','Para igualar todas las frecuencias',
 'El ajuste compensa el nivel global. Aún puedes oír diferencias de espectro y ataque.',
 ['Cálida','Brillante','Agresiva'].map((label,i)=>mixScene(label,{Melody:['warm','shine','edge'][i]},['Filtro suave','Más agudos','Drive de filtro'][i])));
add('mix:22','Espacio y protagonismo',
 'Para crear profundidad, contrasta el ataque y el nivel del primer plano con el fondo. Prueba el balance antes de añadir una reverb.',
 'Alterna las versiones y sigue Melody. Aísla Pad y vuelve a Todo. En el taller de reverb compara después cuánto se aleja el fondo al aumentar el envío.',
 '¿Qué abre espacio en Frente?', 'Reducir Pad y destacar Melody','Subir todo por igual',
 'En Frente el fondo suena más bajo. La compensación global permite juzgar la relación entre capas.',
 [mixScene('Fondo',{Pad:'cloud'},'Pad cerca',{Pad:.29,Melody:.11}),mixScene('Frente',{Pad:'cloud'},'Melody cerca',{Pad:.09,Melody:.32})]);
group(['mix:11','mix:22'],'Mezcla y perspectiva');
const masterScene=(base,label,drive,tip)=>({...base,label,drive,compare:true,guide:[[0,tip]]});
add('master:11','Mastering musical',
 'LUFS-I estima sonoridad integrada. El factor de cresta mide la separación entre pico y RMS. Al limitar más puedes perder contraste aunque aumente la sonoridad.',
 'Escucha el ataque de Snare. Compara los LUFS antes de compensar y la reducción máxima del limitador. Decide si el golpe sigue definido.',
 '¿Qué indica una reducción mayor?', 'Se atenúan más los picos','Hay más rango dinámico por definición',
 'La reducción indica cuánto ha intervenido el limitador. Contrasta el ataque a igual nivel antes de decidir.',
 [masterScene(dnb,'Original',0,'Sin limitador'),masterScene(dnb,'Moderado',4,'Elevación de 4 dB sobre el pico de referencia'),masterScene(dnb,'Intenso',12,'Elevación de 12 dB sobre el pico de referencia')]);
add('master:5','Mastering por género',
 'Elige una referencia con instrumentación y sección parecidas. Un pasaje de Balada y un drop de DnB tienen prioridades distintas. Estos fragmentos son referencias internas.',
 'Compara cada original con su máster al mismo BPM. En DnB sigue Kick y en Balada la caída de Keys. Escribe qué conservarías antes de usar una referencia propia en la clase.',
 '¿Cómo juzgarías el máster de Balada?', 'Con su original a igual sonoridad','Por alcanzar los LUFS del drop',
 'Una etiqueta de género no fija una meta de volumen. Usa el mismo pasaje y escucha primero la intención.',
 [masterScene(dnb,'DnB · A',0,'Ataque original'),masterScene(dnb,'DnB · B',8,'Busca el golpe'),masterScene(ballad,'Balada · A',0,'Caída original'),masterScene(ballad,'Balada · B',4,'Sigue la cola')]);
group(['master:11','master:5'],'Mastering y escucha crítica');

add(15,'Diagnóstico tonal',
 'Separa la afinación de una voz, la compatibilidad del acorde y la nota de Bass. Deja dos capas fijas y cambia solo una.',
 'Parte de Control y alterna cada caso. Compara el Do con Pad, revisa Mi frente a Mi♭ y luego aísla Bass. Corrige en Synth o en Piano Roll según el origen.',
 'Si el MIDI de Melody coincide pero la voz está desviada, ¿qué revisas?', 'Fine del oscilador','BPM',
 'El segundo caso sube 35 cents. En los otros dos hay que revisar el acorde o la nota de Bass contra el Do mayor elegido.',
 ['Control','Afinación','Acorde','Bass'].map((label,i)=>({...study(label,1,{
  notes:line(60,64,67,60),pad:bed(['C']).map(e=>i===2&&e.p===64?{...e,p:63}:e),bass:low([i===3?49:48])
 },[[0,['Do mayor','Melody +35 cents','Terceras distintas','Do♯ grave'][i]]]),tones:{Melody:i===1?'detuned':'still'}})));
add(36,'Diagnóstico rítmico',
 'Un Groove puede desplazar subdivisiones sin perder el pulso. Si una capa completa llega tarde, escucha su relación con Kick antes de cuantizar.',
 'Sigue Kick. En Swing escucha solo los hats entre pulsos. En Desfase el Bass entero llega tarde. Inserta y mueve Bass una semicorchea a la izquierda.',
 '¿Qué corregirías primero en Desfase?', 'El inicio de Bass','La intensidad de los hats',
 'Cada ataque de Bass llega una semicorchea después de Kick. Swing solo retrasa los hats débiles.',
 ['Recto','Swing','Desfase'].map((label,i)=>study(label,1,{kit:groove(four,[4,12],eighth.map((t,j)=>i===1&&j%2?t+.6:t)),bass:four.map(t=>note(48,t+(i===2?1:0),2))},[[0,['Alineados','Hats desplazados','Bass tarde'][i]]],112)));
add(25,'Diagnóstico compositivo',
 'Repetir puede fijar una idea o estancarla. Quitar una capa abre espacio. Muchas voces simultáneas pueden ocultar el gesto emocional.',
 'Canta Melody en cada versión. Compara Vacío con Denso. En Respuesta escucha cómo la pausa y la variación preparan el cierre. Cambia el final para otra emoción.',
 '¿Qué conserva la identidad en Respuesta?', 'El motivo del primer compás','La misma densidad todo el tiempo',
 'Prueba una sola reparación por vez. Recupera el motivo antes de añadir otra capa.',
 [form('Monótono',flat.map(()=>['Bucle','BM'])),form('Vacío',[['Idea','M'],['Espera','B'],['Espera','B'],['Espera','B']]),form('Denso',flat),form('Respuesta',[['Idea','BM'],['Aire','B'],['Variación','BM'],['Cierre',full]],{change:true,end:true})]);
add('prod:36','Diagnóstico de producción',
 'Si el drop parece débil, compara lo que ocurre antes de subir el máster. El contraste depende de la preparación, la transición y la llegada.',
 'Compara el compás 3 en las tres versiones. Inserta Reparación y escucha en loop los compases 2 y 3. Ajusta el hueco sin cambiar el nivel del drop.',
 '¿Qué cambia justo antes del drop en Reparación?', 'Se libera el cuarto pulso','Se duplica el volumen del máster',
 'Las notas del drop son idénticas. Se reducen las capas previas y se deja un pulso de silencio para preparar el regreso.',
 [form('Sin contraste',flat),...['Menos capas','Reparación'].map((label,i)=>form(label,[['Base','BP'],['Subida','DBP'],['Drop',full],['Continúa',full]],{pause:i===1}))]);
group([15,36,25,'prod:36'],'Diagnóstico musical');

// Level applications extend existing lessons. Never change the IDs used by saved answers.
add('arr:36','Contraste por octava',
 'Cambia el registro sin sumar pistas. Compara el mismo motivo en dos alturas con Bass y Pad fijos.',
 'Escucha la vuelta en el compás 3. Aísla Melody y canta el salto. Después comprueba si se distingue mejor del Pad en Todo.',
 '¿Qué cambia en la segunda mitad?', 'Melody sube doce semitonos','Entra otra pista',
 'La segunda vuelta conserva las entradas y la armonía. Solo sube Melody una octava.',
 [0,12].map(shift=>{
  const o=form(shift?'Sube en 3':'Mismo registro',flat);
  o.notes=o.notes.map(e=>({...e,p:e.p-12+(e.s>=32?shift:0)}));
  o.guide=cues(['Motivo','Repite',shift?'Octava alta':'Repite','Cierre']);
  return o
 }));
group(['arr:36'],'Arrangement');
add('sound:93','Firma compartida entre presets',
 'Dos sonidos pueden compartir un gesto de filtro aunque cambien de registro. Elige qué rasgo define tu familia.',
 'Compara Fijo con Firma. Después escucha Firma grave. Inserta ambas firmas y revisa sus rutas de modulación en Vigilio Synth.',
 '¿Qué comparten las dos firmas?', 'LFO y ENV 2 hacia F1 Cutoff','El registro',
 'Mantén las dos rutas y cambia una envolvente para producir una tercera variación.',
 [phraseLab('Fijo','still','Filtro fijo'),phraseLab('Firma','signature','LFO y ENV 2'),phraseLab('Firma grave','signature','Mismo gesto una octava abajo',line(48,52,55,60))]);
group(['sound:93'],'Sound Design');
add('mix:38','Preparar espacio para un retorno',
 'La cola de Pad puede invadir los huecos de Melody. Decide cuánto debe durar la fuente antes de enviarla a la reverb.',
 'Compara el final de cada acorde. Inserta Corto, abre el envío de reverb del DAW y busca la profundidad de Largo sin tapar el siguiente ataque.',
 '¿Qué abre espacio en Corto?', 'Acortar las notas del Pad','Acelerar el proyecto',
 'El retorno se ajusta en el DAW. Aquí se comparan las duraciones de la señal que lo alimentará.',
 [16,6].map(d=>({...mixScene(d===16?'Largo':'Corto',{Pad:'cloud'},'Duración de Pad · '+d+' semicorcheas'),pad:liquid.pad.map(e=>({...e,d}))})));
add('mix:45','Diagnóstico con referencia nivelada',
 'La referencia es una mezcla interna del mismo pasaje. Compara la proporción de Bass y Melody sin perseguir el volumen global.',
 'Compara Referencia con Exceso. En Corrección comprueba si recuperas la lectura de Melody sin eliminar el grave. Justifica tu balance.',
 '¿Qué conviene revisar antes de ecualizar?', 'El balance de Bass','El BPM de la referencia',
 'En Exceso se eleva Bass. El ajuste de sonoridad conserva ese desequilibrio entre pistas.',
 [.30,.46,.34].map((Bass,i)=>mixScene(['Referencia','Exceso','Corrección'][i],{},'Balance de Bass',{Bass})));
group(['mix:38','mix:45'],'Mezcla y perspectiva');
add('master:22','Contraste entre secciones',
 'La evolución de la intensidad es parte del arreglo. Comprueba si el limitador conserva la diferencia entre las dos mitades.',
 'Compara los dos compases. Sigue la llegada de la caja del segundo. En el taller nativo prueba automatizar el nivel antes del limitador.',
 '¿Qué debes evaluar además de los LUFS integrados?', 'El salto de intensidad entre secciones','El nombre del archivo',
 'La primera mitad tiene menor velocidad MIDI. Al presionar el limitador el contraste puede disminuir.',
 [0,9].map(d=>{
  const o=masterScene(dnb,d?'Limitado':'Original',d,'Escucha la entrada del segundo compás');
  for(const k of ['kit','bass','notes'])o[k]=o[k].map(e=>e.s<16?{...e,v:Math.round(e.v*.6)}:e);
  return o
 }));
add('master:33','Densidad y fatiga',
 'En una textura sostenida, más densidad puede disimular los ataques. La fatiga se evalúa también en escuchas largas.',
 'Contrasta los dos ajustes y anota el factor de cresta. Haz una pausa y repite sin mirar los números. Después valida en una sección larga.',
 '¿Basta una muestra breve para certificar fatiga?', 'No, hay que ampliar la escucha','Sí, basta el pico máximo',
 'Aquí puedes detectar pérdida de contraste. La comodidad prolongada exige escuchar más tiempo.',
 [2,11].map(d=>masterScene(liquid,d===2?'Ligero':'Denso',d,'Sigue Pad detrás de Snare')));
add('master:41','Conservar la pegada del drop',
 'Compara la misma entrada de drop a tres niveles de limitación. El objetivo es conservar el golpe y la apertura de Melody.',
 'Escucha el primer Kick y el regreso del Lead. Contrasta la reducción máxima con tu impresión y escribe qué entrega elegirías.',
 '¿Qué comparación permite juzgar la pegada?', 'Mismo pasaje y escucha nivelada','Distinto drop a más volumen',
 'La reducción máxima describe un instante. Decide también por la articulación y el contraste del regreso.',
 [0,5,10].map((d,i)=>masterScene({...form('Drop',[['Antes','BP'],['Drop',full]],{}),bpm:174},['Premáster','Entrega A','Entrega B'][i],d,'Entrada en el compás 2')));
group(['master:22','master:33','master:41'],'Mastering y escucha crítica');


function processStudy(pcm,drive){
 const sr=44100,scale=db=>{
  const gain=10**(db/20);
  for(const ch of pcm)for(let i=0;i<ch.length;i++)ch[i]*=gain
 };
 let stats=analyzePcm(pcm,sr),gr=0;
 if(drive>0){
  scale(drive-stats.truePeakDb);
  const result=limitMasterPcm(pcm,sr,{limMode:'transparent',ceilDb:-1,releaseMs:90});
  pcm=result.chans;gr=result.maxGrDb;stats=analyzePcm(pcm,sr)
 }
 const trim=Math.min(-23-stats.lufsI,-1-stats.truePeakDb);
 scale(trim);
 return {pcm,peak:stats.samplePeakDb,lufs:stats.lufsI,crest:stats.samplePeakDb-stats.rmsDb,gr,monitor:stats.lufsI+trim}
}
function compareAudio(pcm,drive,signal){
 return new Promise((resolve,reject)=>{
  const code=window.__vdPcmAnalyzerSource()+'\n'+vdAcademyTools.masterSource()+'\n'+processStudy.toString()+
   '\nonmessage=e=>{const out=processStudy(e.data.pcm,e.data.drive);postMessage(out,out.pcm.map(c=>c.buffer))}';
  const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  let worker;
  try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  function clean(){signal.removeEventListener('abort',cancel);worker.terminate()}
  function cancel(){clean();reject(new DOMException('Cancelado','AbortError'))}
  signal.addEventListener('abort',cancel,{once:true});
  worker.onmessage=e=>{clean();resolve(e.data)};
  worker.onerror=e=>{clean();reject(Error(e.message))};
  try{worker.postMessage({pcm,drive},pcm.map(channel=>channel.buffer))}catch(error){clean();reject(error)}
 })
}


const names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
const modes={major:'mayor',minor:'menor natural',harmMinor:'menor armónica',phrygian:'frigio',all:'ritmo'};
const labels=VigilioPerformance.lessonTracks;
function build(id,choice,bpm,root,oct,solo){
 const u=units.get(id),o=u.options[choice],n=o.n||4,d=o.d||4;
 const tracks=[];
 [o.kit,o.bass,o.pad,o.notes].forEach((notes,i)=>{
  if(!notes||solo&&solo!==labels[i])return;
  const name=labels[i],tone=o.tones?.[name],level=o.levels?.[name];
  tracks.push({name,kind:i?'serum':'drum',...(tone?{tone}:{}),...(level?{level}:{}),notes:notes.map(e=>({...e,p:e.p+(i?root+12*oct:0)}))})
 });
 return {exercise:true,title:u.title.replace('Drum & Bass','DnB')+' · '+o.label,tracks,bpm,tsNum:n,tsDen:d,bars:o.bars||1,scaleRoot:root,scaleMode:o.mode||'all'}
}
function mount(host,id,api){
 const u=units.get(id);
 host.hidden=!u;
 if(!u&&!host.shadowRoot)return;
 const ui=host.shadowRoot||host.attachShadow({mode:'open'});
 ui.replaceChildren();
 if(!u)return;
 const state=api.state,lesson=api.standalone?guides[id]:null;
 let source,token=0,frame,score,analysis;
 ui.innerHTML=`<style>
 :host{display:block;margin:10px 0;min-width:0;line-height:1.45;overflow-wrap:anywhere}
 :host([hidden]),[hidden]{display:none!important}
 details{border:1px solid var(--line,#395169);border-radius:9px;padding:10px;background:var(--study-ruler,#142131);color:var(--study-textHi,#eaf4ff)}
 .help{margin:8px 0;padding:7px}.help summary{cursor:pointer;color:var(--study-accent,#79caff)}
 .help ol{padding-left:22px}.help li{margin:6px 0}
 .road,.mini{margin:10px 0;padding:8px;border-left:2px solid var(--study-accent,#79caff);background:rgba(0,0,0,.09)}
 .count{display:grid;gap:3px;margin:4px 0 8px}
 .count span{padding:5px 1px;text-align:center;background:var(--study-pianoBeatLine,#324862);border-radius:4px;font-variant-numeric:tabular-nums}
 .count .accent{background:var(--study-accent,#79caff);color:var(--study-ruler,#111824);font-weight:700}
 .mini output{display:block;margin:6px 0}
 .links button{background:transparent;border:none;color:inherit;text-decoration:underline;text-underline-offset:3px;text-align:left}
 button,select,input{overflow-wrap:anywhere}
 .lane span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .lane.key span{background:#e6ebf1;color:#111824;border-bottom:1px solid #8892a2}
 .lane.key.black span{background:#131a24;color:#f2f7ff}
 .lane.pad span{border-left:3px solid var(--study-accent,#7cded2)}
 .readout{display:flex;align-items:center;gap:10px;margin:8px 0}
 .metrics{flex:1;font-variant-numeric:tabular-nums}
 .vd-mx-meter-bank{display:flex;gap:5px;font:10px monospace}
 .vd-mx-scale{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
 .vd-strip-meter{position:relative;height:82px;background:#070f19;width:14px;border-radius:2px}
 .vd-strip-meter i{left:0;top:auto;width:100%;height:0;background:var(--vd-mint,#71e8cb)}
 .vd-strip-meter span{display:none}
 .readout:has(.metrics:empty){display:none}
 .scope{width:100%;height:44px;background:var(--study-prBlack,#101925);margin-top:6px;display:block}
 .variants button[aria-pressed=true]{box-shadow:inset 0 -3px var(--study-accent,#5bf)}

 summary,b{color:color-mix(in srgb,var(--study-textHi,#eaf4ff) 72%,var(--study-accent,#80ebcc));font-weight:700}summary{cursor:pointer}
 .row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:8px 0}
 label{display:grid;gap:3px;font-size:12px}
 p{margin:7px 0}button,select,input{font:inherit;font-size:13px;color:var(--study-textHi,#edf5ff);background:var(--study-prWhite,#172638);padding:7px;border-radius:6px;border:1px solid var(--line,#456480);max-width:100%;box-sizing:border-box}
 button{cursor:pointer}button[aria-pressed=true]{background:var(--mint,#80ebcc);color:#0b1823}
 button:hover,:focus-visible{outline:2px solid var(--blue,#79bfff)}input{width:80px}
 @media(pointer:coarse){button,select,input{min-height:42px}}
 .guide{display:flex;margin:6px 0 3px 58px;gap:2px}
 .guide button{padding:2px 0;cursor:pointer;min-height:30px}
 .guide span,.guide button{min-width:0;box-sizing:border-box;border-radius:3px;background:#24384b;color:#dbefff;text-align:center;font:600 11px/20px system-ui}
 @media(pointer:coarse){.guide button{min-height:44px}}
 .guide .now{color:#071720;background:var(--mint,#80ebcc)}
 .cue{min-height:1.5em;color:inherit}
 .map{position:relative;overflow:hidden;border-radius:6px;background:var(--study-prBlack,#0a1420);color:var(--study-textHi,#eff7ff)}
 .lane{display:flex;height:24px;align-items:center;font:600 11px system-ui}
 .lane span{width:58px;padding-left:5px;box-sizing:border-box}
 .lane div{height:100%;position:relative;flex:1}
 i{position:absolute;top:0;bottom:0}i.hit{top:5px;bottom:5px;border-radius:2px;box-sizing:border-box;border-right:1px solid #123}
 .head{left:58px;right:0;pointer-events:none}.head i{background:var(--study-playhead,#eef6ff);width:2px}
 output{display:block}small{display:block;margin:5px 0}
 </style><details><summary></summary><p></p><div class="row variants"></div>
 <div class="row links"></div><div class="row settings"></div><b class="meta"></b><div class="guide"></div><div class="map"></div><output class="cue"></output>
 <div class="row transport"></div><output role="status"></output><canvas class="scope" width="640" height="88" hidden aria-label="Forma de onda de la escucha"></canvas><div class="readout"><output class="metrics"></output></div><small></small>
 <p class="task"></p><div class="dictation" hidden></div><b class="question"></b><div class="row answers"></div><output class="answer" aria-live="polite"></output></details>`;
 const q=s=>ui.querySelector(s),info=q('output[role=status]'),map=q('.map');
 function palette(p){
  if(!p)return;
  for(const k of ['prBlack','prWhite','textHi','accent','ruler','playhead','pianoBarLine','pianoSubLine','pianoBeatLine','note']){
   if(CSS.supports('color',p[k]))host.style.setProperty('--study-'+k,p[k]);
   else host.style.removeProperty('--study-'+k)
  }
 }
 palette(window.vdThemePalette?.()||Object.fromEntries(['prBlack','prWhite','textHi','accent','ruler','pianoBarLine','pianoSubLine','pianoBeatLine','note'].map(k=>[k,getComputedStyle(host).getPropertyValue('--'+k)])));
 if(api.meter&&u.options.some(v=>v.compare))q('.readout').insertAdjacentHTML('afterbegin',api.meter.meterBank());
 function waveform(pcm){
  const canvas=q('.scope'),g=canvas.getContext('2d');
  canvas.hidden=false;g.clearRect(0,0,640,88);
  g.fillStyle=getComputedStyle(host).getPropertyValue('--study-textHi').trim()||'#a3e5fd';
  const stride=pcm.length/640;
  for(let x=0;x<640;x++){
   let min=1,max=-1;
   for(let i=Math.floor(x*stride),end=Math.floor((x+1)*stride);i<end;i++){
    min=Math.min(min,pcm[i]);max=Math.max(max,pcm[i])
   }
   g.fillRect(x,44-max*44,1,Math.max(1,44*(max-min)))
  }
 }
 q('summary').textContent=(api.standalone||api.courseLesson?'':'Taller · ')+u.title;
 q('p').textContent=u.idea;q('.question').textContent=u.question;
 function add(parent,tag,text=''){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 function button(group,label,fn){
  const b=add(q(group),'button',label);b.type='button';b.onclick=fn;return b
 }
 if(api.review)button('.links','Clase '+api.number+' · '+api.title+' ↗ Resumen',api.review);
 if(api.lesson&&!api.standalone)button('.links','Ver clase',api.lesson);
 function field(label,key,items){
  const l=add(q('.settings'),'label',label),el=add(l,items?'select':'input');
  el.dataset.field=key;
  if(items)items.forEach(([v,t])=>el.add(new Option(t,v)));
  else Object.assign(el,{type:'number',min:40,max:220});
  el.onchange=draw;return el
 }
 const tempo=field('BPM','bpm');tempo.value=state.bpm||u.options[0].bpm;
 const pitched=!!u.options[0].mode;
 const root=pitched&&field('Tónica','root',names.map((n,i)=>[i,n])),oct=pitched&&field('Octava','oct',[[-1,'−1'],[0,'Original'],[1,'+1']]);
 if(root){root.value=state.root||0;oct.value=state.oct||0}
 const solo=field('Pista','solo',[['','Todo']]);
 let choice=u.options[state.choice]?state.choice:lesson?.order?.[0]??0;
 if(lesson&&!state.bpm)tempo.value=u.options[choice].bpm;
 const followTempo=id!=='elige-ritmo'&&new Set(u.options.map(v=>v.bpm)).size>1;
 const variants=u.options.map((v,i)=>button('.variants',lesson?v.label:String.fromCharCode(65+i)+' · '+v.label,()=>{
  if(followTempo&&!state.keepTempo&&v.bpm!==u.options[choice].bpm)tempo.value=v.bpm;
  choice=i;draw()
 }));
 if(lesson?.order)q('.variants').replaceChildren(...lesson.order.map(i=>variants[i]));
 if(followTempo){
  const lock=field('Al cambiar','tempoMode',[[0,'BPM sugeridos'],[1,'Fijar BPM']]);
  lock.value=state.keepTempo?1:0;
  lock.onchange=()=>{state.keepTempo=+lock.value;if(!state.keepTempo)tempo.value=u.options[choice].bpm;draw()}
 }
 const barSteps=()=>score.tsNum*16/score.tsDen;
 let activeCue=-1;
 function showCue(step){
  const guide=u.options[choice].guide;
  if(!guide)return;
  const i=guide.findLastIndex(([start])=>start<=step);
  if(i===activeCue)return;
  const cells=q('.guide').children;
  cells[activeCue]?.classList.remove('now');
  activeCue=i;
  cells[i]?.classList.add('now');
  const chordGuide=state.root&&[14,16,32,39].includes(id);
  q('.cue').textContent=i<0?'':('Compás '+(1+Math.floor(guide[i][0]/barSteps()))+' · '+(chordGuide?'En C, '+guide[i][1]:guide[i][1]))
 }
 function stop(){
  token++;analysis?.abort();analysis=null;cancelAnimationFrame(frame);
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  map.querySelector('.head')?.remove();info.textContent='';showCue(-1)
 }
 function draw(){
  stop();q('.metrics').textContent='';q('.scope').hidden=true;
  const bpm=Math.min(220,Math.max(40,Math.round(+tempo.value||u.options[choice].bpm)));
  tempo.value=bpm;
  if(oct){
   const max=Math.max(...build(id,choice,bpm,0,0).tracks.filter(t=>t.kind!=='drum').flatMap(t=>t.notes.map(e=>e.p)));
   oct.options[2].disabled=max+(+root.value)+12>96;
   if(oct.value==='1'&&oct.options[2].disabled)oct.value=0
  }
  Object.assign(state,{choice,bpm,root:root?+root.value:0,oct:oct?+oct.value:0});
  const full=build(id,choice,bpm,state.root,state.oct);
  const current=score?solo.value:state.solo;
  solo.replaceChildren(new Option('Todo',''),...full.tracks.map(t=>new Option(t.name,t.name)));
  solo.parentElement.hidden=full.tracks.length===1;
  if(full.tracks.some(t=>t.name===current))solo.value=current;
  score=solo.value?{...full,tracks:full.tracks.filter(t=>t.name===solo.value)}:full;
  state.solo=solo.value;
  variants.forEach((b,i)=>b.setAttribute('aria-pressed',i===choice));
  api.save();
  const {bars,tsNum:n,tsDen:d,tracks}=score,bar=16*n/d,len=bars*bar;
  q('.task').textContent=(state.root?'Los nombres de la guía corresponden a C. Vuelve a C para seguirlos. ':'')+u.task;
  q('.meta').textContent=[n+'/'+d,bpm+' BPM',bars+(bars===1?' compás':' compases'),pitched?names[state.root]+' '+modes[score.scaleMode]:'Drums'].join(' · ');
  if(lesson)showExample(full);
  map.replaceChildren();
  const guide=u.options[choice].guide,strip=q('.guide');
  strip.replaceChildren();activeCue=-1;
  strip.hidden=q('.cue').hidden=!guide;
  if(u.group==='Arrangement')q('.task').textContent+=' Pulsa un número para escuchar desde ese compás.';
  if(guide){
   guide.forEach(([start,text],i)=>{
    const end=guide[i+1]?.[0]??len;
    const seek=u.group==='Arrangement';
    const cell=add(strip,seek?'button':'span',id===7?text:id===5?'♪':id===39&&!state.root?text:String(Math.floor(start/bar)+1));
    cell.style.flex=String(end-start);cell.title=text;
    if(seek){
     cell.type='button';cell.title='Escuchar desde el compás '+(i+1)+' · '+text;
     cell.setAttribute('aria-label',cell.title);cell.onclick=()=>listen(start)
    }
   });
   showCue(0)
  }
  if(id===5)dictation();
  map.hidden=id===5&&!replies[state.answer];
  const palette={pianoSubLine:'var(--study-pianoSubLine,#48607938)',pianoBeatLine:'var(--study-pianoBeatLine,#546f8a88)',pianoBarLine:'var(--study-pianoBarLine,#7e9cb7)'};
  const grid=[];
  VigilioPerformance.rollDivisions(Math.max(1,(map.clientWidth-58)/len),{stepsPerBar:bar,stepPerBeat:16/d},{steps:1},palette,(gap,color,w,skip)=>{for(let t=0;t<len;t+=gap)if(!skip?.(t))grid.push([t,color,w])});
  const colored=['#75dec0','#bd9bff','#f2b95d','#75befd'];
  for(const track of tracks){
   const kit=track.kind==='drum',split=tracks.length===1;
   const pitches=split?[...new Set(track.notes.map(e=>e.p))].sort((a,b)=>b-a):[null];
   for(const pitch of pitches){
    const lane=add(map,'div');lane.className='lane';
    if(split)lane.className+=kit?' pad':(' key'+([1,3,6,8,10].includes(pitch%12)?' black':''));
    const title=!split?track.name:kit?({36:'Kick',38:'Snare',42:'Hi-Hat'})[pitch]:names[pitch%12]+(Math.floor(pitch/12)-1);
    add(lane,'span',title).title=kit&&split?api.pads?.get(pitch)||title:title;
    const body=add(lane,'div');
    for(const [t,color,w] of grid)Object.assign(add(body,'i').style,{left:100*t/len+'%',width:w+'px',background:color});
    for(const e of track.notes){
     if(split&&pitch!==e.p)continue;
     const hit=add(body,'i');hit.className='hit';
     Object.assign(hit.style,{left:100*e.s/len+'%',width:100*e.d/len+'%',background:split&&!kit?'var(--study-note,var(--study-accent,#79caff))':colored[labels.indexOf(track.name)],opacity:.35+.65*e.v/127});
     if(!split){const y=kit?({36:17,38:10,42:3})[e.p]:18-(e.p-state.root-state.oct*12-(track.name==='Bass'?36:track.name==='Pad'?51:66))*.95;
      Object.assign(hit.style,{top:Math.min(19,Math.max(1,y))+'px',height:'4px'})}
    }
   }
  }
  map.setAttribute('aria-label',score.title+' · '+tracks.map(t=>t.name).join(', '));map.setAttribute('role','img')
 }
 async function listen(from=0){
  api.stop();const rev=++token;
  info.textContent='Preparando…';
  try{
   const ctx=api.context();await ctx.resume();if(rev!==token)return;
   let channels=await api.audio(score);
   if(rev!==token||!channels||!host.isConnected)return;
   const variant=u.options[choice];
   if(variant.compare){
    analysis=new AbortController();
    const stats=await compareAudio(channels,variant.drive,analysis.signal);
    if(rev!==token||!host.isConnected)return;
    channels=stats.pcm;
    waveform(channels[0]);
    if(api.meter){
     const peak=q('#studyPeak');
     peak.style.height=100*api.meter.meterLevel(stats.peak)+'%';
     peak.closest('.vd-mx-meter-bank').title='Pico de muestra antes de igualar · '+stats.peak.toFixed(1)+' dBFS'
    }
    q('.metrics').textContent='Antes de igualar · '+stats.lufs.toFixed(1)+' LUFS-I · Cresta '+stats.crest.toFixed(1)+' dB'+
     (variant.drive!=null?' · Reducción máx. '+stats.gr.toFixed(1)+' dB':'')+' · Escucha '+stats.monitor.toFixed(1)+' LUFS-I'
   }
   const buffer=ctx.createBuffer(channels.length,channels[0].length,44100);
   channels.forEach((data,i)=>buffer.copyToChannel(data,i));
   source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
   const head=add(map,'i');head.className='head';const cursor=add(head,'i');
   const start=ctx.currentTime,offset=buffer.duration*from/(score.bars*barSteps());
   source.onended=()=>{stop();info.textContent='Fin de la escucha'};
   source.start(start,offset);info.textContent=score.title;
   function update(){
    const progress=Math.min(1,(offset+ctx.currentTime-start)/buffer.duration);
    cursor.style.left=100*progress+'%';
    showCue(progress*score.bars*barSteps());
    frame=requestAnimationFrame(update)
   }
   update()
  }catch(e){if(rev===token){stop();info.textContent=e.message}}
 }
 const run=fn=>async()=>{api.stop();try{await fn(score)}catch(e){info.textContent=e.message}};
 button('.transport','▶ Escuchar',()=>listen());button('.transport','■ Parar',stop);
 if(api.place){
  button('.transport','Insertar y ver',run(api.place));button('.transport','Crear proyecto nuevo',run(api.create));
  const drag=button('.transport','⠿ Arrastrar al arreglo',()=>{info.textContent='Arrastra al compás deseado o pulsa Insertar y ver.'});
  drag.draggable=true;drag.ondragstart=e=>{api.stop();api.drag(e,score)};drag.ondragend=api.endDrag;
  q('small').textContent='Insertar conserva el tempo de tu sesión y requiere el mismo compás. Proyecto nuevo usa los BPM de la práctica.'+
   (u.options[0].compare?' La compensación de escucha y el limitador de prueba no se insertan en tu proyecto.':'')
 }
 // Let the learner enter the pitches before the roll is revealed.
 function dictation(){
  const box=q('.dictation'),target=score.tracks[0].notes.map(n=>n.p);
  box.hidden=false;box.replaceChildren();
  const name=p=>names[p%12]+(Math.floor(p/12)-1);
  add(box,'b','Transcribe las tres notas. Empiezas en '+name(target[0])+'.');
  const fields=add(box,'div');fields.className='row';
  const picks=target.map((p,i)=>{
   const el=add(fields,'select');el.setAttribute('aria-label','Nota '+(i+1));
   el.add(new Option('Nota '+(i+1),''));
   for(const step of [0,2,4,5,7]){
    const midi=target[0]+step;el.add(new Option(name(midi),midi))
   }
   if(!i){el.value=p;el.disabled=true}
   return el
  });
  const result=add(box,'output');result.setAttribute('role','status');
  button('.dictation .row','Comprobar notas',()=>{
   const wrong=picks.findIndex((el,j)=>+el.value!==target[j]);
   if(wrong<0){result.textContent='✓ Las tres alturas coinciden. Ahora canta el final.';map.hidden=false}
   else{
    const value=+picks[wrong].value;
    result.textContent='Nota '+(wrong+1)+' · '+(!value?'Elige una altura.':value>target[wrong]?'Prueba más grave.':'Prueba más agudo.')
   }
  })
 }
 if(id===5)button('.answers','Repetir a ciegas',()=>{
  delete state.answer;api.save();map.hidden=true;q('.answer').textContent='';
  q('summary').textContent=(api.standalone||api.courseLesson?'':'Taller · ')+u.title;dictation();listen()
 }).dataset.repeat='1';
 const replies=u.title.length%2?[u.correct,u.other]:[u.other,u.correct];
 function answer(i,persist=true){
  if(persist){state.answer=i;api.answered?.(replies[i]===u.correct);api.save()}map.hidden=false;
  q('.answer').textContent=(replies[i]===u.correct?'✓ Correcto. ':'Vuelve a escuchar. ')+u.reason;
  q('summary').textContent=(api.standalone||api.courseLesson?'':'Taller · ')+u.title+(replies[i]===u.correct?' ✓':'')
 }
 replies.forEach((t,i)=>button('.answers',t,()=>answer(i)));
 if(replies[state.answer])answer(state.answer,false);
 function showExample(full){
  const box=q('.road'),{tsNum:n,tsDen:d,bpm,tracks}=full;
  box.replaceChildren();
  if(state.root)add(box,'div','La explicación parte de Do. Este esquema sigue la tónica que elegiste.');
  const syllables='Do Do♯ Re Mi♭ Mi Fa Fa♯ Sol La♭ La Si♭ Si'.split(' ');
  const pitch=p=>syllables[p%12]+(Math.floor(p/12)-1);
  const part=name=>tracks.find(t=>t.name===name)?.notes;
  const cells=(label,values,accent=[])=>{
   add(box,'b',label);
   const strip=add(box,'div');strip.className='count';
   const columns=values.length===12?6:values.length===8?4:values.length;
   strip.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';
   values.forEach((v,i)=>{const cell=add(strip,'span',v);if(accent.includes(i))cell.className='accent'})
  };
  if(id==='elige-metro'){
   const group=d===8?3:2,steps=part('Drums');
   cells(n+'/'+d+' · '+(d===8?'grupos de tres':'pares'),steps.map((e,i)=>d===8?i+1:i%2?'y':1+i/2),steps.flatMap((e,i)=>e.p===36?[i]:[]));
   add(box,'div','Kick en color · '+steps.length/group+' apoyos · '+(60/bpm).toFixed(2)+' s por negra · '+(240*n/d/bpm).toFixed(2)+' s por compás');
  }else if(id==='elige-ritmo'){
   const hits=part('Melody');
   cells('Compás 1 → compás 2',['4','y','1','y','2','y'],[2]);
   cells('Ataques',Array.from({length:6},(_,i)=>{const e=hits.find(e=>e.s===12+2*i);return e?pitch(e.p):'·'}),[2]);
   add(box,'div','Una corchea dura '+Math.round(30000/bpm)+' ms. El punto indica que no empieza otra nota.');
  }else if(id==='elige-capas'&&full.bars===1){
   cells('Pulso',[1,2,3,4],[0]);
   for(const name of ['Bass','Melody'])if(part(name))cells(name,part(name).map(e=>pitch(e.p)),[2]);
  }else if(id==='elige-frase'&&full.bars===2){
   const hits=part('Melody');
   cells('Compás 1 · pulsos 1 a 4',[...hits.slice(0,3).map(e=>pitch(e.p)),'Silencio']);
   cells('Compás 2 · pulsos 1 a 4',[pitch(hits[3].p),'Sigue','·','·'],[0]);
  }else if(id==='elige-color'){
   const pad=part('Pad');
   cells('Raíz · tercera · quinta',pad.map(e=>pitch(e.p)),[1]);
   add(box,'div',(pad[1].p-pad[0].p)+' + '+(pad[2].p-pad[1].p)+' semitonos');
  }else if(part('Pad')){
   const pad=part('Pad');
   cells('Pad · un acorde por compás',Array.from({length:4},(_,i)=>pad.filter(e=>e.s===16*i).map(e=>pitch(e.p)).join(' ')),[2,3]);
   if(part('Melody'))add(box,'div','Melody · del compás 3 al 4 · '+part('Melody').filter(e=>e.s===44||e.s===48).map(e=>pitch(e.p)).join(' → '));
  }else cells('Melody',part('Melody').map(e=>pitch(e.p)));
  if(state.solo)add(box,'div','El esquema muestra el conjunto. La escucha y el envío al arreglo usan solo '+state.solo+'.');
 }
 function guideLesson(){
  const intro=q('p');
  intro.replaceChildren();add(intro,'b',lesson.title);add(intro,'span',' '+lesson.intro);
  const help=document.createElement('details');help.className='help';intro.after(help);help.open=true;
  add(help,'summary','Cómo practicar · 3 pasos');
  const steps=add(help,'ol');
  lesson.steps.forEach(step=>add(steps,'li',step));
  const glossary=add(help,'details');add(glossary,'summary','Conceptos clave');add(glossary,'p',lesson.terms);
  const road=document.createElement('div');road.className='road';q('.meta').after(road);
  const quiz=add(q('details'),'div');quiz.className='mini';
  const [question,options,correct,reason]=lesson.check;
  add(quiz,'b',question);
  const answers=add(quiz,'div');answers.className='row extraAnswers';
  const feedback=add(quiz,'output');feedback.setAttribute('aria-live','polite');
  function mark(i){
   Array.from(answers.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   feedback.textContent=(i===correct?'✓ Correcto. ':'Prueba de nuevo. ')+reason;
  }
  options.forEach((text,i)=>button('.extraAnswers',text,()=>{state.quick=i;mark(i);api.save()}));
  if(options[state.quick])mark(state.quick);
  if(id==='elige-tono'){
   const prompts=['Cómoda y natural','Demasiado grave','Demasiado aguda','Me cuesta afinar'];
   const advice=['Canta ahora toda la frase y comprueba ambos extremos.','Prueba Octava +1 o sube un poco la tónica.','Prueba Octava −1 o baja la tonalidad.','Baja los BPM y canta solo la primera nota. Añade una nota cada vez.'];
   add(quiz,'b','¿Cómo te resultó cantarla?');
   const choices=add(quiz,'div');choices.className='row comfort';
   const out=add(quiz,'output');out.setAttribute('aria-live','polite');
   prompts.forEach((text,i)=>button('.comfort',text,()=>{out.textContent=advice[i]}))
  }
  add(quiz,'p',({
   'elige-capas':'La comparación A/B de abajo es otra práctica. Allí suenan Pad y un Do grave sostenido antes de añadir Melody.',
   'elige-frase':'En la comparación A/B de abajo, los dos Mi son corcheas. La versión breve conserva los dos finales.',
   'elige-ritmo':'En la comparación A/B de abajo, Do siempre cae en el uno. Solo B añade Sol como impulso.'
  })[id]||'Después encontrarás otra comparación A/B para practicar el oído y editar tu propia versión.');
 }
 if(api.standalone){
  q('summary').hidden=true;q('details').open=true;guideLesson();
  q('details').setAttribute('aria-label',u.title);draw()
 }else if(api.courseLesson){q('summary').hidden=true;q('details').open=true;q('details').setAttribute('aria-label',u.title);draw()}
 else q('details').ontoggle=()=>{if(!q('details').open)stop();else if(!score)draw()};
 return {stop,palette,playVariant(i){variants[i]?.click();return listen()},feedback:text=>{info.textContent=text},reveal(){
  q('details').open=true;q('summary').focus({preventScroll:true})
 }}
}
// Append-only legacy IDs. Display order can change without renaming stored lessons.
function composition(rows){
 const ids=[5,7,11,14,15,16,19,21,23,25,29,32,33,34,36,38,39,54,60,79,81,83];
 const all=rows.concat(ids.map(study=>{
  const u=units.get(study);
  return {study,level:rows[study-1].level,title:u.title,goal:u.idea,why:u.idea,listen:u.task,task:u.task,detail:u.reason,challenge:u.question,
   quiz:[[u.question,[u.correct,u.other],u.reason]]}
 }));
 // Append within each level so existing recap answers retain their offsets.
 let number=0;
 for(const level of 'BIAS')for(const r of all)if(r.level===level)r.number=++number;
 return all
}
return {units,mount,build,compareAudio,composition}
})();
