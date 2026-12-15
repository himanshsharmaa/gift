import { BotanicalFlower } from './BotanicalFlower';

export function NotFoundPage() {
  return (
    <main id="main" data-page="404" className="cover-fold" style={{ alignContent: 'center' }}>
      <div className="paper-substrate" aria-hidden="true" />
      <div className="cover-fold__stage">
        <div className="cover-fold__copy">
          <p className="cover-fold__eyebrow">PAGE 404 · OFF THE PATH</p>
          <h1 className="cover-fold__h1">This petal drifted away.</h1>
          <p className="cover-fold__subtitle">
            The photograph or chapter you were looking for lives back inside the main garden.
          </p>
          <div className="cover-fold__actions">
            <a href={import.meta.env.BASE_URL} className="btn-story">
              <span>Return to our garden</span>
              <span className="btn-story__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
        <div className="cover-fold__emblem">
          <BotanicalFlower species="forget-me-not" size={120} />
          <p className="cover-fold__signature-quote">A Garden of Little Memories</p>
        </div>
      </div>
    </main>
  );
}
