import { ArrowUpRight, Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react';

const suggestions = [
  { icon: Lightbulb, title: 'Explain a complex idea', prompt: 'Explain a complex idea in simple terms' },
  { icon: PenLine, title: 'Help me write', prompt: 'Help me write a clear and engaging introduction about ' },
  { icon: Code2, title: 'Write or debug code', prompt: 'Help me write or debug code for ' },
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="welcome-screen">
      <div className="welcome-icon"><Sparkles size={24} /></div>
      <p className="eyebrow">A little curiosity goes a long way</p>
      <h1>How can I help you today?</h1>
      <p className="welcome-subtitle">Ask a question, explore an idea, or bring a project to life.</p>
      <div className="suggestion-grid">
        {suggestions.map(({ icon: Icon, title, prompt }) => (
          <button className="suggestion-card" key={title} onClick={() => onSuggestion(prompt)}>
            <span className="suggestion-icon"><Icon size={18} /></span>
            <span>{title}</span>
            <ArrowUpRight className="suggestion-arrow" size={16} />
          </button>
        ))}
      </div>
    </div>
  );
}
