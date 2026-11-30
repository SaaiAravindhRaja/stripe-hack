import { useEffect, useRef, useState } from "react";
import { options } from "../domain/kit.js";
import { checkPlacement, matchTerrarium } from "../domain/quiz.js";
import brightIndirect from "../assets/quiz/bright-indirect.webp";
import gentleDaylight from "../assets/quiz/gentle-daylight.webp";
import directSun from "../assets/quiz/direct-sun.webp";
import veryLittleDaylight from "../assets/quiz/very-little-daylight.webp";
import warmRoom from "../assets/quiz/warm-room.webp";
import coolRoom from "../assets/quiz/cool-room.webp";
import temperatureExtremes from "../assets/quiz/temperature-extremes.webp";
import weeklyCare from "../assets/quiz/weekly-care.webp";
import fortnightlyCare from "../assets/quiz/fortnightly-care.webp";
import woodland from "../assets/quiz/woodland.webp";
import minimal from "../assets/quiz/minimal.webp";
import colourful from "../assets/quiz/colourful.webp";
import surprise from "../assets/woodland.webp";

const questions = [
  {
    id: "light",
    title: "What light reaches the spot?",
    choices: [
      ["medium", "Bright, indirect light", brightIndirect, "Daylight without direct sunbeams."],
      ["low", "Gentle daylight", gentleDaylight, "Some daylight, away from the window."],
      ["direct", "Direct sun", directSun, "A sunbeam hits the spot for part of the day."],
      ["dark", "Very little daylight", veryLittleDaylight, "Dark for most of the day."],
    ],
  },
  {
    id: "temperature",
    title: "How does the room usually feel?",
    choices: [
      ["warm", "Comfortably warm", warmRoom, "Around 20–28°C."],
      ["cool", "Cool or air-conditioned", coolRoom, "Around 16–19°C."],
      ["outside", "Colder or hotter", temperatureExtremes, "Usually below 16°C or above 28°C."],
    ],
  },
  {
    id: "care",
    title: "How often can you check on it?",
    choices: [
      ["weekly", "About once a week", weeklyCare],
      ["fortnightly", "Every two weeks", fortnightlyCare],
    ],
  },
  {
    id: "style",
    title: "Which look feels like you?",
    choices: [
      ["woodland", "Woodland", woodland, "Leafy greens and textured bark."],
      ["minimal", "Minimal", minimal, "Soft greens and pale sand."],
      ["colourful", "Colourful", colourful, "Patterned leaves and dark slate."],
      ["any", "Surprise me", surprise],
    ],
  },
];

const plantingPhotos = { fern: woodland, moss: minimal, fittonia: colourful };

const lightExample = { photo: brightIndirect, caption: "A spot with bright, indirect light", edit: "Edit light answer" };
const temperatureExample = { photo: warmRoom, caption: "A spot with steady room temperature", edit: "Edit temperature answer" };

export default function TerrariumQuiz({ onChoose, onReady }) {
  useEffect(() => { onReady?.(); }, [onReady]);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const heading = useRef(null);
  const issue = checkPlacement({
    light: step > 0 ? answers.light : undefined,
    temperature: step > 1 ? answers.temperature : undefined,
  });
  const question = issue ? null : questions[step];
  const result = question ? null : issue ?? matchTerrarium(answers);
  const kit = result?.kit;
  const temperatureIssue = result?.field === "temperature";
  const example = temperatureIssue ? temperatureExample : lightExample;

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current.focus({ preventScroll: true });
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
              <div className="quiz-options">
                {question.choices.map(([value, label, photo, detail]) => (
                  <label className="quiz-option" key={value}>
                    <img src={photo} alt="" width="358" height="357" />
                    <span className="quiz-option-caption">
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
                    </span>
                  </label>
                ))}
              </div>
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
        <div className="quiz-result">
          <h1 ref={heading} tabIndex={-1}>
            {kit ? <>{options.plant[kit.plant][0]} <i>terrarium.</i></> : "This spot isn’t suitable."}
          </h1>
          <div className="quiz-result-copy">
            {kit ? (
              <>
                <ul className="quiz-kit" aria-label="Recommended kit">
                  {Object.entries(kit).map(([part, value]) => (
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
                  <button className="primary" type="button" onClick={() => onChoose(kit)}>
                    Customise this kit <span aria-hidden="true">→</span>
                  </button>
                  <button className="text-link" type="button" onClick={() => setStep(0)}>Edit answers</button>
                </div>
              </>
            ) : (
              <>
                <p><strong>{result.reason}</strong></p>
                <p>{result.guidance}</p>
                <button className="primary" type="button" onClick={() => setStep(temperatureIssue ? 1 : 0)}>
                  {result.field ? example.edit : "Edit answers"}
                </button>
              </>
            )}
          </div>
          <figure className="quiz-result-photo">
            <img src={kit ? plantingPhotos[kit.plant] : example.photo} alt="" width="358" height="357" />
            <figcaption>{kit ? "Planting example" : example.caption}</figcaption>
          </figure>
        </div>
      )}
    </main>
  );
}
