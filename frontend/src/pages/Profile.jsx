
import {
  Save,
  User,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  getProfile,
  createProfile,
  updateProfile,
} from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function Profile() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    age: "",
    gender: "",
    state: "",
    category: "",
    occupation: "",
    annual_income: "",
  });

  const [profileExists, setProfileExists] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isProfileChecked, setIsProfileChecked] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();

        setForm({
          age: data.age ?? "",
          gender: data.gender ?? "",
          state: data.state ?? "",
          category: data.category ?? "",
          occupation: data.occupation ?? "",
          annual_income: data.annual_income ?? "",
        });

        setProfileExists(true);
        setIsProfileChecked(true);
      } catch (err) {
        if (err.message === "Profile not found") {
          setProfileExists(false);
          setIsProfileChecked(true);
        } else {
          setError(
            err.message || "Unable to load your profile. Please try again."
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isProfileChecked) {
      setError("Your profile could not be verified. Please reload the page.");
      return;
    }

    const age = Number(form.age);
    const annualIncome = Number(form.annual_income);

    if (
      !Number.isInteger(age) ||
      age < 1 ||
      age > 120 ||
      !Number.isFinite(annualIncome) ||
      annualIncome < 0
    ) {
      setError("Please enter valid age and annual income values.");
      return;
    }

    const profileData = {
      age,
      gender: form.gender,
      state: form.state.trim(),
      category: form.category,
      occupation: form.occupation.trim(),
      annual_income: annualIncome,
    };

    if (!profileData.state || !profileData.occupation) {
      setError("Please complete all required fields.");
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      if (profileExists) {
        await updateProfile(profileData);
        setSuccess("Profile updated successfully.");
      } else {
        await createProfile(profileData);
        setProfileExists(true);
        setSuccess("Profile created successfully.");
      }
    } catch (err) {
      setError(
        err.message || "Unable to save your profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="profile-loading">
        <Navbar />

        <div className="profile-loading-content">
          <div className="protected-loading-spinner" />
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile-content">
        <motion.div
          className="profile-header"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="profile-icon">
            <User size={24} />
          </div>

          <div>
            <p className="profile-eyebrow">YOUR PROFILE</p>

            <h1>Tell us about yourself</h1>

            <p>
              Your information helps SchemePilot determine
              which government schemes may be relevant to you.
            </p>
          </div>
        </motion.div>

        <motion.div
          className="profile-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="profile-account">
            <div className="profile-avatar">
              {(user?.full_name || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>{user?.full_name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          {error && (
            <div
              className="profile-message profile-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="profile-message profile-success"
              role="status"
            >
              {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="profile-form"
          >
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="age">Age</label>

                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  placeholder="Enter your age"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="gender">Gender</label>

                <select
                  id="gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="state">State</label>

                <input
                  id="state"
                  name="state"
                  type="text"
                  placeholder="e.g. Karnataka"
                  value={form.state}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="category">Social category</label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="occupation">Occupation</label>

                <input
                  id="occupation"
                  name="occupation"
                  type="text"
                  placeholder="e.g. Student"
                  value={form.occupation}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="annual_income">
                  Annual income (₹)
                </label>

                <input
                  id="annual_income"
                  name="annual_income"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="e.g. 300000"
                  value={form.annual_income}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="profile-form-footer">
              <p>
                This information is used only to determine
                your scheme eligibility.
              </p>

              <button
                type="submit"
                className="profile-save"
                disabled={isSaving || !isProfileChecked}
              >
                <Save size={17} />

                {isSaving
                  ? "Saving..."
                  : profileExists
                    ? "Update Profile"
                    : "Save Profile"}
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}

export default Profile;
