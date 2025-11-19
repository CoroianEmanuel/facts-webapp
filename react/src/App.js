import './style.css'
import {useEffect, useState} from 'react'
import supabase from './supabase';

const CATEGORIES = [
  { name: "technology", color: "#3b82f6" },
  { name: "science", color: "#16a34a" },
  { name: "finance", color: "#ef4444" },
  { name: "society", color: "#eab308" },
  { name: "entertainment", color: "#db2777" },
  { name: "health", color: "#14b8a6" },
  { name: "history", color: "#f97316" },
  { name: "news", color: "#8b5cf6" },
];

function Counter() {
  const [count, setCount] = useState(8);
  return <div>
    <span style={{fontSize: '40px'}}>{count} </span>
    <button className="btn btn-large" onClick={() => setCount((c) => c + 1)}>+1</button>
  </div>
}

function App() {
  const [showForm, setShowForm] = useState(false);
  const [facts, setFacts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentCat, setCurrentCat] = useState("all");

  useEffect(function () {
    async function getFects() {
      setIsLoading(true);

      let query = supabase.from('facts').select('*');

      if (currentCat !== "all") query = query.eq("category", currentCat);

      let { data: facts, error } = await query
      .order("upVote", {ascending: false})
      .limit(100);

      if (!error) setFacts(facts);
      else alert("There was a problem getting data.");
      setIsLoading(false);
    }
    getFects();
  }, [currentCat]);

  return (
    <>
    <Header showForm={showForm} setShowForm={setShowForm}/>
    {showForm ? <FactForm setFacts = {setFacts} setShowForm={setShowForm} /> :  null}

    <main>
      <Categories setCurrentCat={setCurrentCat} />
      {isLoading ? <Loader /> : <FactList facts = {facts} setFacts={setFacts} />}
    </main>
    </>
  )
}

function Loader() {
  return <p className='message'>Loading...</p>
}

function Header({showForm, setShowForm}) {
  return (
  <header> 
      <div className="logo">
        <img src="logo.png" alt="Logo with a message icon" />
        <h1>Today I Learned!</h1>
      </div>
      <button className="btn btn-large btn-open" onClick={() => setShowForm((show) => !show)}>{showForm ? 'Close' : 'Share a fact'}</button>
    </header>
  );
}

// Source - https://stackoverflow.com/a
// Posted by Pavlo, modified by community. See post 'Timeline' for change history
// Retrieved 2025-11-17, License - CC BY-SA 4.0

function isValidHttpUrl(string) {
  let url;
  
  try {
    url = new URL(string);
  } catch (_) {
    return false;  
  }

  return url.protocol === "http:" || url.protocol === "https:";
}


function FactForm({setFacts, setShowForm}) {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [category, setCategory] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const textLength = text.length;

  async function handleSubmit(e) {
    e.preventDefault();
    console.log(text, source, category);

    if (text && isValidHttpUrl(source) && category && text.length <= 200){
      setIsUploading(true);
      const {data: newFact, error} = await supabase.from("facts").insert([{text, source, category}]).select();

      if(!error) setFacts((facts) => [newFact[0], ...facts]);
      setText("");
      setSource("");
      setCategory("");

      setShowForm(false);
      setIsUploading(false);
    }
  }

  return (<form onSubmit={handleSubmit}>
    <input type="text" placeholder="Share a fact with the world..." value={text} onChange={(e) => setText(e.target.value)}  disabled={isUploading} />
      <span className="characters">{200 - textLength}</span>
    <input type="text" placeholder="Trustworthy source..." value={source} onChange={(e) => setSource(e.target.value)} disabled={isUploading} />
    <select value={category} onChange={(e) => setCategory(e.target.value)}>
      <option value="">Choose a category:</option>
      {CATEGORIES.map((el) => <option key={el.name} value={el.name}>{el.name.toUpperCase()}</option>)}
    </select>
    <button className="btn btn-large" disabled={isUploading}>Post</button>
  </form>);
}

function Categories({setCurrentCat}) {
  return (
    <aside> 
      <ul>
      <li className="category">
              <button className="btn btn-all-categories" onClick={() => setCurrentCat("all")}>All</button>
      </li>
        {CATEGORIES.map((cat) => <li key={cat.name} className="category"><button onClick={() => setCurrentCat(cat.name)} className="btn btn-category" style={{backgroundColor: cat.color}}>{cat.name}</button></li>)}
      </ul>
    </aside>
  )
}

function FactList({facts, setFacts}) {
  if (facts.length === 0) {
    return (
      <p className='message'>
        No facts for this category yet! Create the first one.
      </p>
    )
  }

  return (
  <section>
    <ul className="fact-list">{
    facts.map((fact) => (
      <Fact key={fact.id} fact={fact} setFacts={setFacts} />
  ))}
  </ul> 
  <p>There are {facts.length} Facts in the database. Add your one!</p>
  </section>
);}

function Fact({ fact, setFacts }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const isDisputed = fact.upVote + fact.midVote < fact.downVote;

  async function handleVote(columnName) {
    setIsUpdating(true);
    const {data: updateFact, error} = await supabase.from("facts")
    .update({ [columnName]: fact[columnName] + 1})
    .eq("id", fact.id)
    .select();

    setIsUpdating(false);

    if(!error) setFacts((facts) => facts.map((f) => f.id === fact.id ? updateFact[0] : f));
  }

  return (
    <li className="fact">
    <p>
      {isDisputed ? <span className='disputed'>[⛔️ DISPUTED FACT] </span> : null} 
      {fact.text}
      <a
        className="source"
        href={fact.source}
        target="_blank"
        >(Source)
      </a>
    </p>
    <span className="tag" style={{backgroundColor: CATEGORIES.find((el) => el.name === fact.category).color}}>{fact.category}</span>
    <div className="vote-buttons">
      <button className="vote-up" disabled={isUpdating} onClick={() => handleVote("upVote")}>👍 {fact.upVote}</button>
      <button className="vote-mind" disabled={isUpdating} onClick={() => handleVote("midVote")}>🤯 {fact.midVote}</button>
      <button className="vote-dowun" disabled={isUpdating} onClick={() => handleVote("downVote")}>⛔️ {fact.downVote}</button>
    </div>
  </li>
  )
}

export default App;