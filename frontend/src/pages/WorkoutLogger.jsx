
import { useEffect, useState } from "react";
import {
  Activity,
  Save,
  RefreshCw,
  Dumbbell,
  Plus,
  Trash2,
} from "lucide-react";

import api from "../api/client";
import "./WorkoutLogger.css";

const emptyFeedback = {
  target_muscle_stimulus: 3,
  form_confidence: 3,
  difficulty: 3,
  effectiveness: 3,
  discomfort: false,
  comments: "",
};

function WorkoutLogger() {
  const [workouts, setWorkouts] = useState([]);
  const [exerciseCatalog, setExerciseCatalog] = useState([]);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState("");
  const [workoutExercises, setWorkoutExercises] = useState([]);

  const [performance, setPerformance] = useState({});
  const [feedback, setFeedback] = useState({});

  const [loading, setLoading] = useState(true);
  const [loadingWorkout, setLoadingWorkout] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [feedbackSavingId, setFeedbackSavingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load saved workouts and the exercise catalog.
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [workoutResponse, exerciseResponse] = await Promise.all([
        api.get("/workouts/"),
        api.get("/exercises/"),
      ]);

      setWorkouts(workoutResponse.data || []);
      setExerciseCatalog(exerciseResponse.data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load workouts or exercises.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Resolve the name from the workout response first,
  // then fall back to the exercise catalog.
  const getExerciseName = (item) => {
    const catalogExercise = exerciseCatalog.find(
      (exercise) =>
        String(exercise.id) ===
        String(item.exercise_id ?? item.exercise?.id)
    );

    return (
      item.exercise?.name ||
      item.exercise_name ||
      item.name ||
      catalogExercise?.name ||
      `Exercise #${item.exercise_id ?? item.exercise?.id ?? item.id}`
    );
  };

  // Load the exercises belonging to the selected workout.
  const loadWorkout = async (workoutId) => {
    if (!workoutId) {
      setWorkoutExercises([]);
      setPerformance({});
      setFeedback({});
      return;
    }

    try {
      setLoadingWorkout(true);
      setError("");
      setSuccess("");

      const response = await api.get(`/workouts/${workoutId}`);
      const exercises = response.data.exercises || [];

      setWorkoutExercises(exercises);

      const initialPerformance = {};
      const initialFeedback = {};

      for (const item of exercises) {
        initialPerformance[item.id] = [
          { set_number: 1, weight: "", reps: "", rpe: "", rir: "" },
          { set_number: 2, weight: "", reps: "", rpe: "", rir: "" },
          { set_number: 3, weight: "", reps: "", rpe: "", rir: "" },
        ];

        initialFeedback[item.id] = { ...emptyFeedback };
      }

      setPerformance(initialPerformance);
      setFeedback(initialFeedback);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Unable to load this workout's exercises."
      );
    } finally {
      setLoadingWorkout(false);
    }
  };

  const updateSet = (workoutExerciseId, index, field, value) => {
    setPerformance((previous) => ({
      ...previous,
      [workoutExerciseId]: (previous[workoutExerciseId] || []).map(
        (set, i) => (i === index ? { ...set, [field]: value } : set)
      ),
    }));
  };

  const addSet = (workoutExerciseId) => {
    setPerformance((previous) => {
      const current = previous[workoutExerciseId] || [];

      return {
        ...previous,
        [workoutExerciseId]: [
          ...current,
          {
            set_number: current.length + 1,
            weight: "",
            reps: "",
            rpe: "",
            rir: "",
          },
        ],
      };
    });
  };

  const removeSet = (workoutExerciseId, index) => {
    setPerformance((previous) => ({
      ...previous,
      [workoutExerciseId]: (previous[workoutExerciseId] || [])
        .filter((_, i) => i !== index)
        .map((set, i) => ({ ...set, set_number: i + 1 })),
    }));
  };

  const updateFeedback = (workoutExerciseId, field, value) => {
    setFeedback((previous) => ({
      ...previous,
      [workoutExerciseId]: {
        ...previous[workoutExerciseId],
        [field]: value,
      },
    }));
  };

  // Save performance for one exercise.
  const savePerformance = async (item) => {
    const rows = performance[item.id] || [];

    const validRows = rows.filter(
      (set) => set.weight !== "" && set.reps !== ""
    );

    if (validRows.length === 0) {
      setError("Enter weight and reps for at least one set.");
      return;
    }

    const payload = validRows.map((set, index) => ({
      set_number: index + 1,
      weight: Number(set.weight),
      reps: Number(set.reps),
      rpe: set.rpe === "" ? null : Number(set.rpe),
      rir: set.rir === "" ? null : Number(set.rir),
    }));

    if (
      payload.some(
        (set) =>
          set.weight < 0 ||
          set.reps < 1 ||
          (set.rpe !== null && (set.rpe < 1 || set.rpe > 10)) ||
          (set.rir !== null && (set.rir < 0 || set.rir > 10))
      )
    ) {
      setError("Check your weight, reps, RPE and RIR values.");
      return;
    }

    try {
      setSavingId(item.id);
      setError("");
      setSuccess("");

      for (const set of payload) {
        await api.post(
          `/workout-exercises/${item.id}/performance`,
          set
        );
      }

      setSuccess(`Performance saved for ${getExerciseName(item)}.`);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Unable to save performance. Check the backend response."
      );
    } finally {
      setSavingId(null);
    }
  };

  // Save post-workout feedback.
  const saveFeedback = async (item) => {
    try {
      setFeedbackSavingId(item.id);
      setError("");
      setSuccess("");

      const data = feedback[item.id] || emptyFeedback;

      const payload = {
        target_muscle_stimulus: Number(data.target_muscle_stimulus),
        form_confidence: Number(data.form_confidence),
        difficulty: Number(data.difficulty),
        effectiveness: Number(data.effectiveness),
        discomfort: data.discomfort,
        comments: data.comments.trim() || null,
      };

      await api.post(
        `/workout-exercises/${item.id}/feedback`,
        payload
      );

      setSuccess(`Feedback saved for ${getExerciseName(item)}.`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Unable to save feedback.");
    } finally {
      setFeedbackSavingId(null);
    }
  };

  const ratingOptions = (label, value, onChange) => (
    <label className="rating-field">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {[1, 2, 3, 4, 5].map((number) => (
          <option key={number} value={number}>
            {number} / 5
          </option>
        ))}
      </select>
    </label>
  );

  if (loading) {
    return (
      <div className="logger-message">
        <RefreshCw className="loading-icon" size={20} />
        Loading workouts...
      </div>
    );
  }

  return (
    <div className="page-content workout-logger">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">TRACK YOUR TRAINING RESPONSE</div>
          <h1>Workout Logger</h1>
          <p>
            Record your performance and evaluate how each exercise felt.
          </p>
        </div>
      </section>

      {error && <div className="logger-alert error">{error}</div>}
      {success && <div className="logger-alert success">{success}</div>}

      <section className="logger-panel workout-selector">
        <div className="logger-heading">
          <Activity size={19} />
          <h2>Select a Workout</h2>
        </div>

        <select
          value={selectedWorkoutId}
          onChange={(event) => {
            const id = event.target.value;
            setSelectedWorkoutId(id);
            loadWorkout(id);
          }}
        >
          <option value="">Choose a saved workout</option>

          {workouts.map((workout) => (
            <option key={workout.id} value={workout.id}>
              {workout.muscle_group} — {workout.date} (#{workout.id})
            </option>
          ))}
        </select>

        {workouts.length === 0 && (
          <p className="logger-hint">
            Create a workout in Workout Builder first.
          </p>
        )}
      </section>

      {loadingWorkout && (
        <div className="logger-message">
          <RefreshCw className="loading-icon" size={20} />
          Loading exercises...
        </div>
      )}

      {!loadingWorkout && selectedWorkoutId && (
        <section className="logger-exercises">
          {workoutExercises.length === 0 ? (
            <div className="logger-panel logger-message">
              No exercises found in this workout.
            </div>
          ) : (
            workoutExercises.map((item) => (
              <article
                className="logger-panel exercise-log-card"
                key={item.id}
              >
                <div className="logger-exercise-heading">
                  <div className="logger-exercise-icon">
                    <Dumbbell size={20} />
                  </div>

                  <div>
                    <h2>{getExerciseName(item)}</h2>
                    <p>{item.planned_sets || 0} planned sets</p>
                  </div>
                </div>

                {/* Performance logging */}
                <div className="logger-section-heading">
                  <h3>Performance Logging</h3>
                  <span>Record each completed set</span>
                </div>

                <div className="set-table">
                  <div className="set-row set-header">
                    <span>Set</span>
                    <span>Weight (kg)</span>
                    <span>Reps</span>
                    <span>RPE</span>
                    <span>RIR</span>
                    <span></span>
                  </div>

                  {(performance[item.id] || []).map((set, index) => (
                    <div className="set-row" key={index}>
                      <strong>{index + 1}</strong>

                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        placeholder="kg"
                        value={set.weight}
                        onChange={(event) =>
                          updateSet(
                            item.id,
                            index,
                            "weight",
                            event.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="1"
                        placeholder="Reps"
                        value={set.reps}
                        onChange={(event) =>
                          updateSet(
                            item.id,
                            index,
                            "reps",
                            event.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="1–10"
                        value={set.rpe}
                        onChange={(event) =>
                          updateSet(
                            item.id,
                            index,
                            "rpe",
                            event.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="0"
                        max="10"
                        placeholder="0–10"
                        value={set.rir}
                        onChange={(event) =>
                          updateSet(
                            item.id,
                            index,
                            "rir",
                            event.target.value
                          )
                        }
                      />

                      <button
                        className="icon-action remove-set"
                        onClick={() => removeSet(item.id, index)}
                        disabled={
                          (performance[item.id] || []).length <= 1
                        }
                        title="Remove set"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="set-actions">
                  <button
                    className="secondary-action"
                    onClick={() => addSet(item.id)}
                  >
                    <Plus size={15} />
                    Add Set
                  </button>

                  <button
                    className="primary-action"
                    onClick={() => savePerformance(item)}
                    disabled={savingId === item.id}
                  >
                    <Save size={15} />
                    {savingId === item.id ? "Saving..." : "Save Performance"}
                  </button>
                </div>

                {/* Post-workout feedback */}
                <div className="logger-section-heading feedback-heading">
                  <h3>Post-workout Feedback</h3>
                  <span>Rate your experience</span>
                </div>

                <div className="feedback-grid">
                  {ratingOptions(
                    "Target Muscle Stimulus",
                    feedback[item.id]?.target_muscle_stimulus ?? 3,
                    (value) =>
                      updateFeedback(
                        item.id,
                        "target_muscle_stimulus",
                        value
                      )
                  )}

                  {ratingOptions(
                    "Form Confidence",
                    feedback[item.id]?.form_confidence ?? 3,
                    (value) =>
                      updateFeedback(item.id, "form_confidence", value)
                  )}

                  {ratingOptions(
                    "Difficulty",
                    feedback[item.id]?.difficulty ?? 3,
                    (value) =>
                      updateFeedback(item.id, "difficulty", value)
                  )}

                  {ratingOptions(
                    "Effectiveness",
                    feedback[item.id]?.effectiveness ?? 3,
                    (value) =>
                      updateFeedback(item.id, "effectiveness", value)
                  )}
                </div>

                <label className="discomfort-option">
                  <input
                    type="checkbox"
                    checked={feedback[item.id]?.discomfort || false}
                    onChange={(event) =>
                      updateFeedback(
                        item.id,
                        "discomfort",
                        event.target.checked
                      )
                    }
                  />
                  <span>
                    I experienced discomfort during this exercise
                  </span>
                </label>

                <textarea
                  className="feedback-comments"
                  rows={3}
                  placeholder="Additional observations (optional)..."
                  value={feedback[item.id]?.comments || ""}
                  onChange={(event) =>
                    updateFeedback(item.id, "comments", event.target.value)
                  }
                />

                <button
                  className="primary-action feedback-save"
                  onClick={() => saveFeedback(item)}
                  disabled={feedbackSavingId === item.id}
                >
                  <Save size={15} />
                  {feedbackSavingId === item.id
                    ? "Saving..."
                    : "Save Feedback"}
                </button>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}

export default WorkoutLogger;
