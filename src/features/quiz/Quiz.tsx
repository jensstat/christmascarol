import { useId } from 'react';
import { Icon } from '../../components/Icon';
import type { QuizQuestion } from '../../content';
import { useProgress } from '../../store/progress';
import './quiz.css';

interface Props {
  stave: number;
  questions: QuizQuestion[];
}

export function Quiz({ stave, questions }: Props) {
  const answers = useProgress((s) => s.quiz[stave]) ?? {};
  const answer = useProgress((s) => s.answer);
  const reset = useProgress((s) => s.resetQuiz);
  const headingId = useId();
  if (questions.length === 0) return null;

  const done = Object.keys(answers).length;
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <section className="quiz" aria-labelledby={headingId}>
      <h2 id={headingId}>Check your understanding</h2>
      <p className="intro">
        {questions.length} quick {questions.length === 1 ? 'question' : 'questions'} on this stave.
      </p>
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        const answered = chosen !== undefined;
        return (
          <fieldset key={qi} className="q">
            <legend>
              {qi + 1}. {q.question}
            </legend>
            {q.options.map((o, oi) => {
              const isRight = answered && oi === q.answer;
              const isWrong = answered && oi === chosen && chosen !== q.answer;
              return (
                <button
                  key={oi}
                  type="button"
                  className={isRight ? 'right' : isWrong ? 'wrong' : undefined}
                  aria-disabled={answered}
                  aria-pressed={answered ? oi === chosen : undefined}
                  onClick={() => !answered && answer(stave, qi, oi)}
                >
                  <span>{o}</span>
                  {isRight && (
                    <span className="mark">
                      <Icon name="check" size={16} /> Correct answer
                    </span>
                  )}
                  {isWrong && (
                    <span className="mark">
                      <Icon name="cross" size={16} /> Your answer
                    </span>
                  )}
                </button>
              );
            })}
            <div aria-live="polite">
              {answered && (
                <p className="why">
                  <strong>{chosen === q.answer ? 'Correct! ' : 'Not quite. '}</strong>
                  {q.explanation}
                </p>
              )}
            </div>
          </fieldset>
        );
      })}
      {done > 0 && (
        <div className="quiz-foot">
          <p aria-live="polite">
            {done === questions.length
              ? `You got ${correct} of ${questions.length} right.`
              : `${done} of ${questions.length} answered.`}
          </p>
          <button type="button" className="ib" onClick={() => reset(stave)}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
