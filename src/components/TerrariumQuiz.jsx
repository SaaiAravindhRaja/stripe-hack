import { useEffect, useRef, useState } from "react";
import { options } from "../domain/kit.js";
import { matchTerrarium } from "../domain/quiz.js";

const questions = [
  {
    id: "light",
    title: "What light reaches the spot?",
    choices: [
      ["medium", "Bright, indirect light", "Daylight fills the spot without a sunbeam hitting it."],
      ["low", "Gentle daylight", "The spot gets some daylight but sits away from the window."],
      ["direct", "Direct sun", "A sunbeam hits the spot for part of the day."],
      ["dark", "Very little daylight", "The spot is dark for most of the day."],
    ],
  },
  {
    id: "temperature",
    title: "How does the room usually feel?",
    choices: [
      ["warm", "Comfortably warm", "Around 20–28°C."],
      ["cool", "Cool or air-conditioned", "Around 16–19°C."],
      ["outside", "Colder or hotter", "Usually below 16°C or above 28°C."],
    ],
  },
  {
    id: "care",
    title: "How often can you check on it?",
    choices: [
      ["weekly", "About once a week"],
      ["fortnightly", "Every two weeks"],
    ],
  },
  {
    id: "style",
    title: "Which look feels like you?",
    choices: [
      ["woodland", "Woodland", "Leafy greens and textured bark."],
      ["minimal", "Minimal", "Soft greens and pale sand."],
      ["colourful", "Colourful", "Patterned leaves and dark slate."],
      ["any", "Surprise me"],
    ],
  },
];

export default function TerrariumQuiz({ onChoose }) {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const heading = useRef(null);
  const question = questions[step];
  const result = question ? null : matchTerrarium(answers);

  useEffect(() => {
    heading.current.focus();
  }, [step]);

  return (
    <main className="quiz">
      {question ? (
        <>
          <h1>Find your <i>terrarium.</i></h1>
          <p className="quiz-step">Question {step + 1} of {questions.length}</p>
          <form key={question.id} onSubmit={(event) => {
            event.preventDefault();
            setStep(step + 1);
          }}>
            <fieldset>
              <legend ref={heading} tabIndex={-1}>{question.title}</legend>
              {question.choices.map(([value, label, detail]) => (
                <label className="quiz-option" key={value}>
                  <input
                    type="radio"
                    name={question.id}
                    value={value}
                    checked={answers[question.id] === value}
                    onChange={() => setAnswers({ ...answers, [question.id]: value })}
                    required
                  />
                  <span>
                    <strong>{label}</strong>
                    {detail && <small>{detail}</small>}
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="quiz-actions">
              <button className="primary" type="submit">
                {step === questions.length - 1 ? "See my match" : "Continue"}
                <span aria-hidden="true">→</span>
              </button>
              {step > 0 && (
                <button className="text-link" type="button" onClick={() => setStep(step - 1)}>Back</button>
              )}
            </div>
          </form>
        </>
      ) : (
        <>
          <h1 ref={heading} tabIndex={-1}>
            {result.kit ? <>{options.plant[result.kit.plant][0]} <i>terrarium.</i></> : "Try a different spot."}
          </h1>
          {result.kit ? (
            <>
              <ul className="quiz-kit" aria-label="Recommended kit">
                {Object.entries(result.kit).map(([part, value]) => (
                  <li key={part}>
                    <span aria-hidden="true" className={"swatch " + value} />
                    {options[part][value][0]}
                  </li>
                ))}
              </ul>
              <p>
                {result.choseForConditions &&
                  "Your preferred look guided the ground cover. Your room and care routine guided the plant choice. "}
                {result.reason}
              </p>
              <h2>Where to put it and how to care for it</h2>
              <p>{result.care}</p>
              <div className="quiz-actions">
                <button className="primary" type="button" onClick={() => onChoose(result.kit)}>
                  Customise this kit <span aria-hidden="true">→</span>
                </button>
                <button className="text-link" type="button" onClick={() => setStep(0)}>Edit answers</button>
              </div>
            </>
          ) : (
            <>
              <p>{result.guidance}</p>
              <button className="primary" type="button" onClick={() => setStep(0)}>Edit answers</button>
            </>
          )}
        </>
      )}
    </main>
  );
}
