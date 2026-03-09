import { useState, useEffect, useLayoutEffect } from "react";
import { tv } from "tailwind-variants";

// import "./App.css";
const classNameStyles = ({ mode, strength }) => {
  const style = {
    container: "min-h-screen flex items-center justify-center px-4",
    wrapper: "rounded-2xl shadow-xl p-6 md:p-8 w-full max-w-md ",
    titleWrapper: "flex justify-between mb-4",
    titleHead: "text-2xl font-bold text-blue-500",
    btnStyle: "text-sm bg-gray-500 px-2 py-1 rounded",
    passwordLengthStyle:
      "border rounded-lg p-3 mb-3 text-center font-mono break-all min-h-[50px] bg-gray-100 text-black",
    showPasswordStyle: "text-sm text-blue-500 mb-3",
    copyPasswordStyle:
      "w-full bg-green-600 text-white py-2 rounded-lg mb-3 hover:bg-green-700",
    passwordStrengthStyleWrapper: "w-full bg-gray-300 h-2 rounded mb-6",
    passwordRangeStyle: "mb-6",
    passwordRangeLabel: "block mb-2",
    includeLetterStyle: "flex flex-col gap-2 mb-6 text-sm",
    includeLetterLabel: "flex gap-2",
    includeNumberStyle: "flex gap-2",
    includeSymbolLabel: "flex gap-2",
    generatePasswordStyle:
      "w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition mb-6",
    recentPasswordStyleWrapper: "flex justify-between mb-2",
    strengthStyle: "text-center mb-2 font-semibold",
    strengthCheck: "h-2 rounded transition-all duration-300",
    inputRangeStyle: "w-full",
    recentPasswordStyle: "font-semibold",
    historyStyle: "flex gap-2",
    excludeSimilarStyle: "flex gap-2",
    downloadPasswordStyle: "text-xs text-blue-500",
    clearPasswordStyle: "text-xs text-red-500",
    historyStyleWrapper: "font-mono text-sm space-y-2",
    historyStyleList:
      "bg-gray-100 text-black flex justify-between items-center p-2 rounded",
    historySpan: "break-all",
    copyPasswordBtn: "text-xs bg-green-500 text-white px-2 py-1 rounded",
    savePasswordStyle:"rounded bg-blue-500 p-2"
  };

  const variants = {
    mode: {
      true: {
        container: "bg-gray-800 text-white",
        wrapper: "bg-slate-900",
      },
      false: {
        container: "bg-white",
        wrapper: "bg-slate-200",
      },
    },
    strength: {
      Weak: {
        strengthStyle: "text-red-500",
        strengthCheck: "bg-red-500 w-1/3",
      },
      Medium: {
        strengthStyle: "text-yellow-500",
        strengthCheck: "bg-yellow-500 w-2/3",
      },
      Strong: {
        strengthStyle: "text-green-500",
        strengthCheck: "bg-green-500 w-full",
      },
    },
  };
  const selectedVariants = [variants.mode[mode]];

  const result = selectedVariants.reduce(
    (acc, variant) => {
      Object.keys(variant).forEach((key) => {
        acc[key] = acc[key] ? `${acc[key]} ${variant[key]}` : variant[key];
      });
      return acc;
    },
    { ...style },
  );

  return result;
};

function App() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(10);

  const [includeLetters, setIncludeLetters] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [excludeSimilar, setExcludeSimilar] = useState(false);

  const [strength, setStrength] = useState("");
  const [history, setHistory] = useState([]);

  const [showPassword, setShowPassword] = useState(true);
  const [copied, setCopied] = useState(false);

  const [darkMode, setDarkMode] = useState(true);

  const lowerCaseLetters = "abcdefghijklmnopqrstuvwxyz";
  const upperCaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const symbols = "@&^.,?#!%*_=+-<>/";

  const similarChars = /[0O1l]/g; //[azAZ09]

  // Load history
  useLayoutEffect(() => {
    const saved = localStorage.getItem("passwordHistory");

    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem("passwordHistory", JSON.stringify(history));
  }, [history]);

  const generatePassword = () => {
    let allowedChars = "";

    if (includeLetters) allowedChars += lowerCaseLetters + upperCaseLetters;
    if (includeNumbers) allowedChars += numbers;
    if (includeSymbols) allowedChars += symbols;

    if (excludeSimilar) {
      allowedChars = allowedChars.replace(similarChars, "");
    }

    if (allowedChars === "") {
      alert("Please select at least one option");
      return;
    }

    let newPassword = "";

    for (let i = 0; i < length; i++) {
      const index = Math.floor(Math.random() * allowedChars.length);
      newPassword += allowedChars[index];
    }

    // guarantee at least one type selected
    if (includeNumbers && !/[0-9]/.test(newPassword)) {
      newPassword += numbers[Math.floor(Math.random() * numbers.length)];
    }

    if (includeSymbols && !/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      newPassword += symbols[Math.floor(Math.random() * symbols.length)];
    }

    newPassword = newPassword.slice(0, length);

    setPassword(newPassword);
    checkStrength(newPassword);
  };

  const checkStrength = (pass) => {
    let score = 0;

    if (pass.length >= 8) score++;
    if (pass.length >= 12) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) setStrength("Weak");
    else if (score <= 4) setStrength("Medium");
    else setStrength("Strong");
  };

  const copyPassword = (pass) => {
    navigator.clipboard.writeText(pass);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const saveToHistory = () => {
    if (!password) return;

    setHistory((prev) => [password, ...prev.slice(0, 9)]);

    setPassword("");
  };

  const clearPasswords = () => {
    setHistory([]);
    localStorage.removeItem("passwordHistory");
  };

  const downloadPasswords = () => {
    const blob = new Blob([history.join("\n")], { type: "text/plain" });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "passwords.txt";

    a.click();
  };

  const style = classNameStyles({
    mode: darkMode,
  });

  return (
    <div className={style.container}>
      <div className={style.wrapper}>
        <div className={style.titleWrapper}>
          <h1 className={style.titleHead}>Password Generator</h1>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className={style.btnStyle}
          >
            {darkMode ? "Light" : "Dark"}
          </button>
        </div>

        {/* PASSWORD DISPLAY */}

        <div className={style.passwordLengthStyle}>
          {password
            ? showPassword
              ? password
              : "•".repeat(password.length)
            : "Click below to generate password"}
        </div>

        {password && (
          <button
            className={style.showPasswordStyle}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide Password" : "Show Password"}
          </button>
        )}

        {password && (
          <button
            onClick={() => copyPassword(password)}
            className={style.copyPasswordStyle}
          >
            {copied ? "Copied!" : "Copy Password"}
          </button>
        )}

        {password && (
          <button onClick={saveToHistory} className={style.savePasswordStyle}>
            Save Password
          </button>
        )}

        {/* STRENGTH */}

        <p className={style.strengthStyle}>
          {strength && `Strength: ${strength}`}
        </p>

        <div className={style.passwordStrengthStyleWrapper}>
          <div className={style.strengthCheck}></div>
        </div>

        {/* LENGTH */}

        <div className={style.passwordRangeStyle}>
          <label className={style.passwordRangeLabel}>Length: {length}</label>

          <input
            type="range"
            min="4"
            max="30"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className={style.inputRangeStyle}
          />
        </div>

        {/* OPTIONS */}

        <div className={style.includeLetterStyle}>
          <label className={style.includeLetterLabel}>
            <input
              type="checkbox"
              checked={includeLetters}
              onChange={(e) => setIncludeLetters(e.target.checked)}
            />
            Letters
          </label>

          <label className={style.includeNumberStyle}>
            <input
              type="checkbox"
              checked={includeNumbers}
              onChange={(e) => setIncludeNumbers(e.target.checked)}
            />
            Numbers
          </label>

          <label className={style.includeSymbolLabel}>
            <input
              type="checkbox"
              checked={includeSymbols}
              onChange={(e) => setIncludeSymbols(e.target.checked)}
            />
            Symbols
          </label>

          <label className={style.excludeSimilarStyle}>
            <input
              type="checkbox"
              checked={excludeSimilar}
              onChange={(e) => setExcludeSimilar(e.target.checked)}
            />
            Exclude similar characters
          </label>
        </div>

        <button
          onClick={generatePassword}
          className={style.generatePasswordStyle}
        >
          Generate Password
        </button>

        {/* HISTORY */}

        <div>
          <div className={style.recentPasswordStyleWrapper}>
            <p className={style.recentPasswordStyle}>Recent passwords</p>

            <div className={style.historyStyle}>
              {history.length > 0 && (
                <>
                  <button
                    className={style.downloadPasswordStyle}
                    onClick={downloadPasswords}
                  >
                    Download
                  </button>

                  <button
                    className={style.clearPasswordStyle}
                    onClick={clearPasswords}
                  >
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          <ul className={style.historyStyleWrapper}>
            {history.length > 0 &&
              history.map((item, index) => (
                <li key={index} className={style.historyStyleList}>
                  <span className={style.historySpan}>{item}</span>

                  <button
                    onClick={() => copyPassword(item)}
                    className={style.copyPasswordBtn}
                  >
                    Copy
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
