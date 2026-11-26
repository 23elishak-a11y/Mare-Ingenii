"use client";

import { FormEvent, useEffect, useState } from "react";

type Article = { id: string; title: string; body: string; category: string; citations: string; status: string; updated_at: number };

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [selected, setSelected] = useState<Article | null>(null);

  async function load() {
    const response = await fetch("/api/articles");
    if (response.ok) {
      const items = await response.json() as Article[];
      setArticles(items);
      setSelected(current => current ? items.find(item => item.id === current.id) || current : items[0] || null);
    }
  }

  useEffect(() => {
    fetch("/api/auth").then(response => response.json()).then(data => {
      if (data.authenticated) { setSignedIn(true); void load(); }
    });
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/auth", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({code}) });
    const data = await response.json();
    if (!response.ok) { setError(data.error); return; }
    setError(""); setSignedIn(true); await load();
  }

  async function save(publish = false) {
    if (!selected) return;
    const response = await fetch("/api/articles", {
      method:"PUT", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...selected, status:publish ? "published" : "draft"}),
    });
    if (!response.ok) { setError("Could not save this article."); return; }
    await load();
  }

  async function createArticle() {
    const response = await fetch("/api/articles", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({title:"Untitled article"}) });
    if (!response.ok) { setError("Could not create article."); return; }
    await load();
  }

  if (!signedIn) return <main className="gate">
    <div className="sigil">M</div><p className="kicker">PRIVATE KNOWLEDGE STUDIO</p><h1>MARE INGENII</h1>
    <p className="intro">A knowledge resource authored and published only by you.</p>
    <form onSubmit={login}><input aria-label="Numerical access code" type="password" inputMode="numeric" value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,"").slice(0,12))} placeholder="ACCESS CODE"/><button>UNLOCK STUDIO</button></form>
    {error && <p className="error">{error}</p>}
  </main>;

  return <main className="studio">
    <header><div className="wordmark"><span>M</span> MARE INGENII</div><div className="header-note">OWNER-AUTHORED KNOWLEDGE ENVIRONMENT</div><button className="signout" onClick={async()=>{await fetch("/api/auth",{method:"DELETE"});setSignedIn(false);}}>SIGN OUT</button></header>
    <section className="hero"><div><p className="kicker">ARTICLE STUDIO / PRIVATE</p><h1>Ideas, precisely.</h1><p>Every article is your work. Nothing is generated or published without your explicit action.</p></div><div className="private-badge"><i/> PRIVATE LIBRARY</div></section>
    <section className="workspace">
      <aside className="library"><div className="library-head"><span>LIBRARY · {articles.length}</span><button onClick={createArticle}>＋ NEW</button></div>{articles.map(article=><button key={article.id} className={`article-link ${selected?.id===article.id?"chosen":""}`} onClick={()=>setSelected(article)}><span className="status">{article.status}</span><strong>{article.title}</strong><small>{article.category}</small></button>)}</aside>
      <article className="editor">
        {selected ? <><div className="editor-actions"><span>LAST SAVED {new Date(selected.updated_at).toLocaleString()}</span><button onClick={()=>save(false)}>SAVE DRAFT</button><button className="publish" onClick={()=>save(true)}>PUBLISH ARTICLE</button></div><input className="title" value={selected.title} onChange={event=>setSelected({...selected,title:event.target.value})} placeholder="Article title"/><input className="category" value={selected.category} onChange={event=>setSelected({...selected,category:event.target.value})} placeholder="Category"/><textarea className="body" value={selected.body} onChange={event=>setSelected({...selected,body:event.target.value})} placeholder="Write your article. Add citations and sources with care."/><label className="citation-label">CITATIONS · ONE SOURCE PER LINE</label><textarea className="citations" value={JSON.parse(selected.citations || "[]").join("\n")} onChange={event=>setSelected({...selected,citations:JSON.stringify(event.target.value.split("\n").filter(Boolean))})} placeholder="Author, title, publisher, URL, publication date"/></> : <div className="empty">Create a new article to begin your private library.</div>}
        {error && <p className="error">{error}</p>}
      </article>
    </section>
    <footer>MARE INGENII <span>·</span> PRIVATE BY DEFAULT <span>·</span> PUBLICATION REQUIRES YOUR ACTION</footer>
  </main>;
}
