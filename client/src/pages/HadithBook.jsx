
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HADITH_BOOKS,
  getHadithChapters
} from "../hadithData";
import "./Hadith.css";

export default function HadithBook() {
  const { bookId } = useParams();

  const book = HADITH_BOOKS.find(
    (b) => b.id === bookId
  );

  const [chapters, setChapters] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    getHadithChapters(bookId)
      .then((data) => {
        if (active) setChapters(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId]);

  if (!book) {
    return <h2>Hadith book not found.</h2>;
  }

  const filtered = chapters.filter((chapter) =>
    `${chapter.id} ${chapter.title} ${chapter.urduTitle}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="hadith-page">

      <Link to="/hadith" className="back-link">
        ← All Hadith Books
      </Link>

      <div className={`book-banner banner-${book.color}`}>

        <div className={`book-cover small-cover cover-${book.color}`}>
          <div className="book-decoration">
            <h2>{book.urdu}</h2>
          </div>
        </div>

        <div>
          <h2>{book.name}</h2>
          <p className="banner-urdu">{book.urdu}</p>
          <span>Hadith Collection</span>
        </div>

      </div>

      <div className="chapter-tabs">
        <button className="selected-tab">
          List
        </button>
        <button
          onClick={() => {
            window.location.href = "/bookmarks";
          }}
        >
          Bookmarks
        </button>
      </div>

      <input
        className="chapter-search"
        placeholder="Search chapters..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && (
        <p className="loading">
          Loading chapters...
        </p>
      )}

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="chapter-list">

          {filtered.map((chapter) => (

            <Link
              key={chapter.id}
              to={`/hadith/${bookId}/${chapter.id}`}
              className="chapter-item"
            >

              <span className="chapter-number">
                {chapter.id}
              </span>

              <div className="chapter-name">
                <strong>{chapter.title}</strong>

                {chapter.urduTitle && (
                  <span className="urdu-name">
                    {chapter.urduTitle}
                  </span>
                )}
              </div>

              <span className="chapter-arrow">
                ›
              </span>

            </Link>

          ))}

          {filtered.length === 0 && (
            <p className="no-results">
              No chapters found.
            </p>
          )}

        </div>
      )}

    </div>
  );
}
