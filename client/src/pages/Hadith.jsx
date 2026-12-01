
import { useState } from "react";
import { Link } from "react-router-dom";
import { HADITH_BOOKS } from "../hadithData";
import "./Hadith.css";

export default function Hadith() {
  const [search, setSearch] = useState("");

  const filteredBooks = HADITH_BOOKS.filter((book) =>
    `${book.name} ${book.urdu}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="hadith-page">

      <div className="hadith-header">
        <h1>Hadith</h1>
        <p>Explore authentic Hadith collections</p>
      </div>

      <div className="hadith-search">
        <span>⌕</span>
        <input
          type="text"
          placeholder="Search Hadith books..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="hadith-grid">

        {filteredBooks.map((book) => (

          <Link
            to={`/hadith/${book.id}`}
            className="hadith-book"
            key={book.id}
          >

            <div className={`book-cover cover-${book.color}`}>

              <div className="book-decoration">
                <span className="book-bismillah">
                  بِسْمِ اللَّهِ
                </span>

                <h2>{book.urdu}</h2>

                <div className="book-line"></div>

                <span className="book-english">
                  {book.name}
                </span>
              </div>

            </div>

            <h3>{book.name}</h3>

            <p className="urdu-name">
              {book.urdu}
            </p>

          </Link>

        ))}

      </div>

      {filteredBooks.length === 0 && (
        <p className="no-results">
          No Hadith books found.
        </p>
      )}

    </div>
  );
}
