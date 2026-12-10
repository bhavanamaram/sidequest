import 'react-native-url-polyfill/auto';
import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,Text,View,TextInput,Pressable,Image,Linking,StyleSheet,ActivityIndicator,Alert} from 'react-native';
import {SvgXml} from 'react-native-svg';
import cover from './cover';
import Storage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Picker from 'expo-image-picker';
import {createClient} from '@supabase/supabase-js';

const url=process.env.EXPO_PUBLIC_SUPABASE_URL,key=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const db=url&&key?createClient(url,key,{auth:{storage:Storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}):null;
const tabs=['Today','Explore','Friends','Journal','Profile'];
const localDay=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function countStreak(rows){const dates=new Set(rows.map(r=>r.day)),d=new Date();let n=0;if(!dates.has(localDay(d)))d.setDate(d.getDate()-1);while(dates.has(localDay(d))){n++;d.setDate(d.getDate()-1)}return n}
function check(result){if(result.error)throw result.error;return result.data}
function Button({children,onPress,muted=false}){return <Pressable accessibilityRole="button" onPress={onPress} style={[s.button,muted&&s.secondary]}><Text style={[s.buttonText,muted&&{color:'#472e23'}]}>{children}</Text></Pressable>}
function Field(props){return <TextInput placeholderTextColor="#746053" style={s.input} {...props}/>}
function Card({children,color}){return <View style={[s.card,{backgroundColor:color||'#ffdca0'}]}>{children}</View>}
function Heading({children}){return <Text style={s.heading}>{children}</Text>}
function Photo({path}){const [uri,set]=useState(null);useEffect(()=>{let active=true;set(null);if(path)db.storage.from('recaps').createSignedUrl(path,3600).then(({data})=>{if(active)set(data?.signedUrl)});return()=>{active=false}},[path]);return uri?<Image accessibilityLabel="Outing photo" source={{uri}} style={{height:200,borderRadius:12}}/>:null}
export default function App(){
 const [session,setSession]=useState(null),[busy,work]=useState(false),[email,setEmail]=useState(''),[pass,setPass]=useState('');
 useEffect(()=>{if(!db)return;db.auth.getSession().then(({data})=>setSession(data.session));const {data}=db.auth.onAuthStateChange((_,v)=>setSession(v));return()=>data.subscription.unsubscribe()},[]);
 async function auth(signup){work(true);try{const args={email:email.trim(),password:pass};const data=check(await(signup?db.auth.signUp(args):db.auth.signInWithPassword(args)));if(signup&&!data.session)Alert.alert('Check your email','Confirm your email, then sign in.')}catch(e){Alert.alert('Sign-in',e.message)}finally{work(false)}}
 if(session)return <City key={session.user.id} user={session.user}/>;
 return <SafeAreaView style={s.root}><ScrollView contentContainerStyle={s.page}><Text style={s.brand}>✳ Sidequest</Text><Text style={s.kicker}>BERKELEY FIELD GUIDE</Text><Heading>Take the long way.</Heading><SvgXml xml={cover} width="100%" height={175}/><Card color="#ffbac7">{db?<><Text style={s.body}>Sign in to collect outings and trade ideas with friends.</Text><Field accessibilityLabel="Email" placeholder="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/><Field accessibilityLabel="Password" placeholder="Password" secureTextEntry value={pass} onChangeText={setPass}/>{busy?<ActivityIndicator/>:<><Button onPress={()=>auth(false)}>Sign in</Button><Button muted onPress={()=>auth(true)}>Create account</Button></>}</>:<Text style={s.body}>Connect your Supabase project in native/.env to open the field guide.</Text>}</Card></ScrollView></SafeAreaView>
}
function City({user}){
 const [tab,go]=useState('Today'),[ready,setReady]=useState(false),[handle,name]=useState(''),[registered,register]=useState(false),[busy,work]=useState(false);
 const [mission,setMission]=useState(null),[saved,setSaved]=useState([]),[budget,cap]=useState('0'),[minutes,time]=useState('30'),[vibe,mood]=useState('');
 const [rows,setRows]=useState([]),[friends,setFriends]=useState([]),[target,find]=useState(''),[note,write]=useState(''),[photo,picture]=useState(null),[shared,share]=useState(false),[compose,recap]=useState(false);
 const store='sidequest:'+user.id+':',mine=rows.filter(r=>r.author===user.id),done=mine.find(r=>r.day===localDay());
 async function run(fn){work(true);try{await fn()}catch(e){Alert.alert('Sidequest',e.message||'Please try again.')}finally{work(false)}}
 async function refresh(){
  const results=await Promise.all([db.from('recaps').select('*,profiles!recaps_author_fkey(handle)').order('day',{ascending:false}),db.from('friendships').select('*,fromProfile:profiles!friendships_sender_fkey(handle),toProfile:profiles!friendships_recipient_fkey(handle)')]);
  setRows(check(results[0]));setFriends(check(results[1]));
 }
 async function load(){
  const p=check(await db.from('profiles').select('handle').eq('id',user.id).maybeSingle());if(p){name(p.handle);register(true)}
  const data=JSON.parse(await Storage.getItem(store+'prefs')||'{}');cap(data.budget||'0');time(data.minutes||'30');
  setSaved(JSON.parse(await Storage.getItem(store+'saved')||'[]'));
  setMission(JSON.parse(await Storage.getItem(store+'mission')||'null'));await refresh();setReady(true)
 }
 useEffect(()=>{run(load)},[]);
 async function generate(){
  if(!budget.trim()||!minutes.trim()||!Number.isFinite(+budget)||+budget<0||!Number.isFinite(+minutes)||+minutes<5)throw Error('Enter a spending cap and at least five minutes.');
  let latitude=37.8715,longitude=-122.273;const perm=await Location.requestForegroundPermissionsAsync();
  if(perm.granted){const pos=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});latitude=pos.coords.latitude;longitude=pos.coords.longitude}
  const m=check(await db.functions.invoke('mission',{body:{latitude,longitude,budget:+budget,minutes:+minutes,vibe}}));
  const item={...m,day:localDay(),budget,minutes};await Storage.setItem(store+'mission',JSON.stringify(item));setMission(item);go('Today')
 }
 async function bookmark(m){const id=m.placeId||m.venue;if(saved.some(v=>(v.placeId||v.venue)===id))return;const next=[m,...saved];await Storage.setItem(store+'saved',JSON.stringify(next));setSaved(next)}
 async function finish(){
  if(!mission||mission.day!==localDay())throw Error('Draw today’s mission first.');
  let path=null;
  if(photo){const bytes=await(await fetch(photo.uri)).arrayBuffer();const mime=photo.mimeType||'image/jpeg';path=user.id+'/'+Date.now()+'.'+(mime.split('/')[1]||'jpg');check(await db.storage.from('recaps').upload(path,bytes,{contentType:mime}))}
  const result=await db.from('recaps').insert({author:user.id,day:localDay(),title:mission.title,venue:mission.venue,note,photo:path,shared});
  if(result.error){if(path)await db.storage.from('recaps').remove([path]);throw result.error}
  recap(false);write('');picture(null);share(false);await refresh();go('Journal')
 }
 async function invite(){const p=check(await db.from('profiles').select('id').eq('handle',target.trim().toLowerCase()).maybeSingle());if(!p||p.id===user.id)throw Error('Enter another explorer’s handle.');check(await db.from('friendships').insert({sender:user.id,recipient:p.id}));find('');await refresh()}
 const act=fn=>()=>run(fn);
 const feed=items=>items.map(r=><Card key={r.id} color="#f5dfad"><Text style={s.kicker}>{r.day} · @{r.profiles?.handle}</Text><Text style={s.sub}>{r.title}</Text><Text>{r.venue}</Text><Photo path={r.photo}/>{!!r.note&&<Text style={s.body}>{r.note}</Text>}{r.author!==user.id&&<Button muted onPress={act(()=>bookmark({title:r.title,venue:r.venue,task:r.note}))}>{saved.some(m=>m.venue===r.venue)?'Saved':'Save idea'}</Button>}</Card>);
 const today=mission?.day===localDay()?mission:null;
 return <SafeAreaView style={s.root}><View style={s.mast}><Text style={s.brand}>✳ Sidequest</Text><Text style={s.kicker}>BERKELEY</Text></View><ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
 {!ready?<Button onPress={act(load)}>Load field guide</Button>:!registered?<Card><Heading>Pick a handle.</Heading><Field placeholder="e.g. eastbaywalker" value={handle} autoCapitalize="none" onChangeText={name}/><Text>3–24 lowercase letters, digits or underscores.</Text><Button onPress={act(async()=>{check(await db.from('profiles').insert({id:user.id,handle:handle.trim().toLowerCase()}));register(true)})}>Join the guide</Button></Card>:<>
 <Text style={s.kicker}>{localDay()}　/　{countStreak(mine)} DAY STREAK</Text><Heading>{{Today:'Today’s outing.',Explore:'Explore.',Friends:'Friends.',Journal:'Field notes.',Profile:'Your defaults.'}[tab]}</Heading>
 {tab==='Today'&&(done?<Card><Text style={s.kicker}>COMPLETED TODAY</Text><Text style={s.sub}>{done.title}</Text><Button onPress={()=>go('Journal')}>Open journal</Button></Card>:compose&&today?<Card><Text style={s.sub}>Record the outing</Text><Field placeholder="What caught your eye?" value={note} onChangeText={write} multiline/><Button muted onPress={act(async()=>{const r=await Picker.launchImageLibraryAsync({quality:.65,mediaTypes:['images']});if(!r.canceled)picture(r.assets[0])})}>{photo?'Change photo':'Add a photo'}</Button>{photo&&<Image source={{uri:photo.uri}} style={{height:160}}/>}<Button muted onPress={()=>share(!shared)}>{shared?'Audience · Friends':'Audience · Only me'}</Button><Button onPress={act(finish)}>Finish quest</Button><Button muted onPress={()=>recap(false)}>Back</Button></Card>:<Card color="#ffbac7"><SvgXml xml={cover} width="100%" height={150}/><Text style={s.kicker}>{today?.venue||'DAILY MISSION'}</Text><Text style={s.sub}>{today?.title||'Where to today?'}</Text><Text style={s.body}>{today?.task||'Draw a nearby outing based on your time and spending cap. Without location access, the search starts in central Berkeley.'}</Text><Text>{today?.minutes||minutes} min available · ${today?.budget||budget} cap</Text>{today&&<><Button onPress={()=>recap(true)}>Record this outing</Button>{today.map&&<Button muted onPress={act(()=>Linking.openURL(today.map))}>Open place in Maps</Button>}</>}<Field placeholder="Change the vibe, e.g. free and quiet" value={vibe} onChangeText={mood}/><Button muted onPress={act(generate)}>{today?'Draw another mission':'Find my mission'}</Button></Card>)}
 {tab==='Explore'&&<><Card color="#acd0dc"><Text style={s.sub}>Try a different mood</Text><Field value={vibe} onChangeText={mood} placeholder="What sounds good today?"/><Button onPress={act(generate)}>Find a nearby idea</Button></Card><Text style={s.sub}>Saved places</Text>{saved.length?saved.map((m,i)=><Card key={i}><Text style={s.kicker}>{m.venue}</Text><Text style={s.sub}>{m.title}</Text><Button muted onPress={act(async()=>{const next=saved.filter((_,j)=>j!==i);await Storage.setItem(store+'saved',JSON.stringify(next));setSaved(next)})}>Remove idea</Button></Card>):<Text>Save an idea from a friend’s recap to collect it here.</Text>}</>}
 {tab==='Friends'&&<><Card color="#adcdda"><Text style={s.sub}>Find an explorer</Text><Field placeholder="Friend’s handle" autoCapitalize="none" value={target} onChangeText={find}/><Button onPress={act(invite)}>Send request</Button></Card>{friends.map(f=><Card key={f.sender+f.recipient}><Text>@{f.sender===user.id?f.toProfile.handle:f.fromProfile.handle} · {f.accepted?'Friends':'Pending'}</Text>{!f.accepted&&f.recipient===user.id&&<Button onPress={act(async()=>{check(await db.from('friendships').update({accepted:true}).eq('sender',f.sender).eq('recipient',user.id));await refresh()})}>Accept request</Button>}</Card>)}<Text style={s.sub}>Recent outings</Text><Button muted onPress={act(refresh)}>Refresh feed</Button>{feed(rows.filter(r=>r.author!==user.id))}{!rows.some(r=>r.author!==user.id)&&<Text>Friends’ shared outings appear here after you connect.</Text>}</>}
 {tab==='Journal'&&(mine.length?feed(mine):<Card><Text style={s.sub}>Your first field note</Text><Text>Complete a mission to add your first entry.</Text></Card>)}
 {tab==='Profile'&&<Card><Text style={s.sub}>@{handle}</Text><Text>Daily spending cap ($)</Text><Field value={budget} onChangeText={cap} keyboardType="numeric"/><Text>Time available (minutes)</Text><Field value={minutes} onChangeText={time} keyboardType="numeric"/><Button onPress={act(async()=>{if(!budget.trim()||!minutes.trim()||!Number.isFinite(+budget)||!Number.isFinite(+minutes)||+budget<0||+minutes<5)throw Error('Enter a valid budget and time.');await Storage.setItem(store+'prefs',JSON.stringify({budget,minutes}));Alert.alert('Preferences saved')})}>Save defaults</Button><Button muted onPress={act(async()=>check(await db.auth.signOut()))}>Sign out</Button></Card>}
 </>}</ScrollView>{registered&&<View style={s.nav}>{tabs.map(t=><Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:t===tab}} onPress={()=>{go(t);if(t==='Friends'||t==='Journal')run(refresh)}}><Text style={[s.link,t===tab&&s.selected]}>{t}</Text></Pressable>)}</View>}{busy&&<View style={s.loading}><ActivityIndicator size="large" color="#ab362a"/></View>}</SafeAreaView>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#faf3e1'},page:{padding:22,gap:18,paddingBottom:40},mast:{paddingHorizontal:22,paddingVertical:14,borderBottomWidth:1,borderColor:'#cbb69f',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{fontFamily:'serif',fontStyle:'italic',fontWeight:'bold',fontSize:30,color:'#a63125'},kicker:{fontSize:11,fontWeight:'700',letterSpacing:1.3,color:'#774132'},heading:{fontFamily:'serif',fontWeight:'bold',fontSize:46,color:'#432b23'},sub:{fontFamily:'serif',fontStyle:'italic',fontWeight:'bold',fontSize:30,color:'#652d24'},body:{fontSize:17,lineHeight:24,color:'#382a25'},card:{padding:21,borderRadius:20,gap:14},button:{backgroundColor:'#ad3829',padding:14,borderRadius:22,alignItems:'center'},buttonText:{color:'white',fontWeight:'700'},secondary:{backgroundColor:'#fff5e2'},input:{backgroundColor:'#fffaec',padding:14,borderRadius:10,color:'#35231d'},nav:{flexDirection:'row',justifyContent:'space-evenly',paddingVertical:12,backgroundColor:'#392a23'},link:{color:'#fff3dc',paddingVertical:7,fontSize:14},selected:{color:'#ffb7c6',fontWeight:'bold',textDecorationLine:'underline'},loading:{...StyleSheet.absoluteFillObject,backgroundColor:'#faf3e199',justifyContent:'center'}})
