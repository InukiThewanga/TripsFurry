import { useState } from "react";

const PersonalizationForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    petName: "",
    favoriteActivity: "",
    funnyMoment: "",
    personality: "",
    journalTone: "cute",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-6 font-amatic text-rose-700">
      <h2 className="text-2xl font-bold mb-4 border-b border-rose-300 pb-2">
        Personalize Your Pet Journal
      </h2>

      <input
        name="petName"
        value={formData.petName}
        onChange={handleChange}
        required
        placeholder="Pet's Name"
        className="border border-rose-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder-rose-300"
      />

      <input
        name="favoriteActivity"
        value={formData.favoriteActivity}
        onChange={handleChange}
        required
        placeholder="Favorite Activity"
        className="border border-rose-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder-rose-300"
      />

      <input
        name="funnyMoment"
        value={formData.funnyMoment}
        onChange={handleChange}
        placeholder="Funniest Moment"
        className="border border-rose-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder-rose-300"
      />

      <input
        name="personality"
        value={formData.personality}
        onChange={handleChange}
        placeholder="Describe your pet in one word"
        className="border border-rose-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder-rose-300"
      />

      <select
        name="journalTone"
        value={formData.journalTone}
        onChange={handleChange}
        className="border border-rose-300 rounded-md p-3 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400"
      >
        <option value="cute">Cute</option>
        <option value="funny">Funny</option>
        <option value="emotional">Emotional</option>
      </select>

      <button
        type="submit"
        className="bg-rose-400 hover:bg-rose-600 text-white rounded-md py-3 font-semibold transition"
      >
        Generate Journal
      </button>
    </form>
  );
};

export default PersonalizationForm;