
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HADITH_BOOKS,
  getHadithChapter
} from "../hadithData";
import "./Hadith.css";

const STORAGE_KEY = "noor_hadith_bookmarks";

export default function HadithChapter() {
  const { bookId, chapterId } = useParams();

  const book = HADITH_BOOKS.find(
    (b) => b.id === bookId
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setData(null);

    getHadithChapter(bookId, chapterId)
      .then((result) => {
        if (active) setData(result);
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
  }, [bookId, chapterId]);

  function toggleBookmark(hadith) {
    const exists = bookmarks.some(
      (item) =>
        item.bookId === bookId &&
        String(item.number) === String(hadith.number)
    );

    let updated;

    if (exists) {
      updated = bookmarks.filter(
        (item) =>
          !(
            item.bookId === bookId &&
            String(item.number) === String(hadith.number)
          )
      );
    } else {
      updated = [
        ...bookmarks,
        {
          bookId,
          number: hadith.number,
          chapterId,
          chapterTitle: data?.chapterTitle || ""
        }
      ];
    }

    setBookmarks(updated);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );
  }

  if (!book) {
    return <h2>Hadith book not found.</h2>;
  }

  return (
    <div className="hadith-page reader-page">

      <Link
        to={`/hadith/${bookId}`}
        className="back-link"
      >
        ← {book.name}
      </Link>

      <div className="reader-heading">

        <p>{book.name}</p>

        <h2>
          {data?.chapterTitle || `Chapter ${chapterId}`}
        </h2>

        {data?.chapterUrdu && (
          <h3 className="urdu-name">
            {data.chapterUrdu}
          </h3>
        )}

      </div>

      {loading && (
        <p className="loading">
          Loading Arabic and Urdu Hadith...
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

      {!loading && !error && data?.hadiths?.map(
        (hadith, index) => {

          const saved = bookmarks.some(
            (item) =>
              item.bookId === bookId &&
              String(item.number) === String(hadith.number)
          );

          return (

            <article
              className="hadith-card"
              key={hadith.number}
            >

              <div className="hadith-card-header">

                <span>
                  [{hadith.number}]
                </span>

                <button
                  className={`bookmark-button ${
                    saved ? "saved" : ""
                  }`}
                  onClick={() => toggleBookmark(hadith)}
                  title="Bookmark Hadith"
                >
                  {saved ? "★" : "☆"}
                </button>

              </div>

              <p
                className="arabic-hadith"
                dir="rtl"
                lang="ar"
              >
                {hadith.arabic || "Arabic text unavailable"}
              </p>

              <div className="hadith-divider"></div>

              <p
                className="urdu-hadith"
                dir="rtl"
                lang="ur"
              >
                {hadith.urdu || "اردو ترجمہ دستیاب نہیں"}
              </p>

              <div className="hadith-reference">
                <span>
                  {book.name} · Hadith {hadith.number}
                </span>

                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${hadith.arabic}\n\n${hadith.urdu}\n\n${book.name} ${hadith.number}`
                    );
                  }}
                >
                  Copy
                </button>
              </div>

              {index === data.hadiths.length - 1 && (
                <p className="last-hadith">
                  End of chapter
                </p>
              )}

            </article>

          );
        }
      )}

      {!loading &&
        !error &&
        (!data?.hadiths || data.hadiths.length === 0) && (
          <p className="no-results">
            No Hadith available in this chapter.
          </p>
        )}

      <div className="source-note">
        Source:{" "}
        <a
          href="https://github.com/fawazahmed0/hadith-api"
          target="_blank"
          rel="noreferrer"
        >
          Hadith API
        </a>
        . Verify references against the original editions.
      </div>

    </div>
  );
}
