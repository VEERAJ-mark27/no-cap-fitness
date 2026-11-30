import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Target,
  ArrowLeftRight,
  Activity,
  Dumbbell,
  AlertCircle,
  Trophy,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";

import api from "../api/client";
import "./ExerciseIntelligence.css";

function ResultPanel({
  title,
  subtitle,
  icon: Icon,
  loading,
  error,
  children,
  emptyText,
  isEmpty,
}) {
  return (
    <section className="intelligence-panel">
      <div className="intelligence-panel-heading">
        <div className="intelligence-panel-icon">
          <Icon size={19} />
        </div>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>

      {loading ? (
        <div className="intelligence-state">
          <RefreshCw className="loading-icon" size={19} />
          Loading analysis...
        </div>
      ) : error ? (
        <div className="intelligence-error">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      ) : isEmpty ? (
        <div className="intelligence-state">{emptyText}</div>
      ) : (
        children
      )}
    </section>
  );
}

function Metric({ label, value, suffix = "" }) {
  return (
    <div className="intel-metric">
      <span>{label}</span>
      <strong>{value ?? "—"}{suffix}</strong>
    </div>
  );
}

function ExerciseIntelligence() {
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState("");

  const [suitability, setSuitability] = useState(null);
  const [substitutions, setSubstitutions] = useState(null);
  const [ranked, setRanked] = useState([]);
  const [coverage, setCoverage] = useState(null);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingExercise, setLoadingExercise] = useState(false);
  const [loadingRanked, setLoadingRanked] = useState(false);
  const [loadingCoverage, setLoadingCoverage] = useState(false);

  const [suitabilityError, setSuitabilityError] = useState("");
  const [substitutionError, setSubstitutionError] = useState("");
  const [rankedError, setRankedError] = useState("");
  const [coverageError, setCoverageError] = useState("");
  const [suitabilityNoHistory, setSuitabilityNoHistory] = useState(false);

  // Load exercises and workouts.
  // Prefer an exercise that already has personal training history.
  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      try {
        const [exerciseResponse, workoutResponse] = await Promise.all([
          api.get("/exercises/"),
          api.get("/workouts/"),
        ]);

        if (cancelled) return;

        const exerciseList = exerciseResponse.data || [];
        const workoutList = workoutResponse.data || [];

        setExercises(exerciseList);
        setWorkouts(workoutList);

        const historyResults = await Promise.allSettled(
          exerciseList.map((exercise) =>
            api.get(
              `/workout-exercises/exercises/${exercise.id}/personal-response`
            )
          )
        );

        if (cancelled) return;

        const withHistory = exerciseList.find((exercise, index) => {
          const result = historyResults[index];

          return (
            result.status === "fulfilled" &&
            Number(result.value.data?.sessions_count || 0) > 0
          );
        });

        setSelectedExerciseId(
          String((withHistory || exerciseList[0])?.id || "")
        );

        setSelectedWorkoutId(String(workoutList[0]?.id || ""));
      } catch (error) {
        console.error("Exercise Intelligence initial load:", error);
      } finally {
        if (!cancelled) setLoadingInitial(false);
      }
    }

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load suitability and substitutions for the selected exercise.
  useEffect(() => {
    if (!selectedExerciseId) {
      setSuitability(null);
      setSubstitutions(null);
      return;
    }

    let cancelled = false;

    async function loadExerciseAnalysis() {
      setLoadingExercise(true);
      setSuitability(null);
      setSubstitutions(null);
      setSuitabilityError("");
      setSubstitutionError("");
      setSuitabilityNoHistory(false);

      const [suitabilityResult, substitutionResult] =
        await Promise.allSettled([
          api.get(
            `/recommendations/exercises/${selectedExerciseId}/suitability`
          ),
          api.get(
            `/recommendations/exercises/${selectedExerciseId}/substitutions`
          ),
        ]);

      if (cancelled) return;

      if (suitabilityResult.status === "fulfilled") {
        setSuitability(suitabilityResult.value.data);
      } else if (suitabilityResult.reason.response?.status === 404) {
        setSuitabilityNoHistory(true);
      } else {
        setSuitabilityError(
          suitabilityResult.reason.response?.data?.detail ||
            "Unable to load suitability analysis."
        );
      }

      if (substitutionResult.status === "fulfilled") {
        setSubstitutions(substitutionResult.value.data);
      } else {
        setSubstitutionError(
          substitutionResult.reason.response?.data?.detail ||
            "Unable to load exercise alternatives."
        );
      }

      setLoadingExercise(false);
    }

    loadExerciseAnalysis();

    return () => {
      cancelled = true;
    };
  }, [selectedExerciseId]);

  // Load ranked exercise recommendations.
  const loadRankedRecommendations = async () => {
    try {
      setLoadingRanked(true);
      setRankedError("");

      const response = await api.get("/recommendations/ranked/");
      const payload = response.data;

      const rows = Array.isArray(payload)
        ? payload
        : payload?.recommendations ||
          payload?.ranked_exercises ||
          payload?.results ||
          [];

      setRanked(Array.isArray(rows) ? rows : []);
    } catch (error) {
      setRankedError(
        error.response?.data?.detail ||
          "Unable to load ranked recommendations."
      );
    } finally {
      setLoadingRanked(false);
    }
  };

  useEffect(() => {
    loadRankedRecommendations();
  }, []);

  // Load muscle coverage for the selected workout.
  useEffect(() => {
    if (!selectedWorkoutId) {
      setCoverage(null);
      setCoverageError("");
      return;
    }

    let cancelled = false;

    async function loadCoverage() {
      try {
        setLoadingCoverage(true);
        setCoverageError("");
        setCoverage(null);

        const response = await api.get(
          `/recommendations/workouts/${selectedWorkoutId}/coverage`
        );

        if (!cancelled) {
          setCoverage(response.data);
        }
      } catch (error) {
        if (!cancelled) {
          setCoverageError(
            error.response?.data?.detail ||
              "Unable to load workout coverage."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingCoverage(false);
        }
      }
    }

    loadCoverage();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkoutId]);

  const selectedExercise = exercises.find(
    (item) => String(item.id) === selectedExerciseId
  );

  const substitutionList = useMemo(() => {
    if (Array.isArray(substitutions)) return substitutions;

    return (
      substitutions?.substitutions ||
      substitutions?.alternatives ||
      []
    );
  }, [substitutions]);

  const muscleRows =
    coverage?.muscle_coverage || coverage?.coverage || [];

  const redundancyPairs = coverage?.redundancy_pairs || [];

  if (loadingInitial) {
    return (
      <div className="intelligence-state page-loading">
        <RefreshCw className="loading-icon" size={20} />
        Loading Exercise Intelligence...
      </div>
    );
  }

  return (
    <div className="page-content exercise-intelligence">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">PERSONAL EXERCISE ANALYSIS</div>
          <h1>Exercise Intelligence</h1>
          <p>
            Understand your training response and make more informed
            exercise choices.
          </p>
        </div>
      </section>

      {/* Individual exercise analysis */}
      <section className="intelligence-section">
        <div className="intelligence-section-heading">
          <div>
            <div className="eyebrow">INDIVIDUAL EXERCISE</div>
            <h2>Exercise Analysis</h2>
          </div>
        </div>

        <div className="intelligence-selector">
          <div className="selector-label">
            <Search size={17} />
            <label htmlFor="intelligence-exercise">
              Select an exercise
            </label>
          </div>

          <select
            id="intelligence-exercise"
            value={selectedExerciseId}
            onChange={(event) =>
              setSelectedExerciseId(event.target.value)
            }
          >
            <option value="">Choose an exercise</option>

            {exercises.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </select>

          {selectedExercise && (
            <div className="selected-exercise-meta">
              {[
                selectedExercise.equipment,
                selectedExercise.movement_pattern,
                selectedExercise.difficulty,
              ]
                .filter(Boolean)
                .map((value) => (
                  <span key={value}>{value}</span>
                ))}
            </div>
          )}

          {exercises.length === 0 && (
            <p className="intelligence-muted">
              No exercises found. Add exercises to your library first.
            </p>
          )}
        </div>

        {selectedExerciseId && (
          <div className="intelligence-results">
            <ResultPanel
              title="Personal Suitability"
              subtitle="Your recorded response to this exercise"
              icon={Target}
              loading={loadingExercise}
              error={suitabilityError}
              isEmpty={!suitability && suitabilityNoHistory}
              emptyText="No personal training history yet. Log this exercise and submit feedback to generate a suitability score."
            >
              {suitability && (
                <div className="suitability-layout">
                  <div className="suitability-score">
                    <span>SUITABILITY SCORE</span>

                    <strong>
                      {suitability.suitability_score ??
                        suitability.score ??
                        "—"}
                      <small>/100</small>
                    </strong>

                    <div className="score-track">
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              0,
                              Number(
                                suitability.suitability_score ??
                                  suitability.score ??
                                  0
                              )
                            )
                          )}%`,
                        }}
                      />
                    </div>

                    <small>
                      {suitability.confidence_level ||
                        "Based on recorded feedback"}
                    </small>
                  </div>

                  <div className="intel-metrics-grid">
                    <Metric
                      label="Average stimulus"
                      value={suitability.average_stimulus}
                    />
                    <Metric
                      label="Form confidence"
                      value={suitability.average_form_confidence}
                    />
                    <Metric
                      label="Effectiveness"
                      value={suitability.average_effectiveness}
                    />
                    <Metric
                      label="Sessions recorded"
                      value={suitability.sessions_count}
                    />
                  </div>

                  <div
                    className={`discomfort-note ${
                      suitability.discomfort_warning ? "warning" : ""
                    }`}
                  >
                    {suitability.discomfort_warning ? (
                      <ShieldAlert size={16} />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}

                    {suitability.discomfort_warning
                      ? "Discomfort has been reported for this exercise."
                      : "No discomfort reports recorded."}

                    {suitability.discomfort_reports !== undefined && (
                      <span>
                        ({suitability.discomfort_reports})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </ResultPanel>

            <ResultPanel
              title="Exercise Substitutions"
              subtitle="Alternative exercises suggested by the backend"
              icon={ArrowLeftRight}
              loading={loadingExercise}
              error={substitutionError}
              isEmpty={
                !!substitutions && substitutionList.length === 0
              }
              emptyText="No alternatives found for this exercise."
            >
              {substitutions && (
                <div className="substitution-content">
                  <p className="intel-context">
                    Alternatives for{" "}
                    <strong>
                      {substitutions.original_exercise_name ||
                        selectedExercise?.name}
                    </strong>
                  </p>

                  <div className="substitution-list">
                    {substitutionList.map((item, index) => (
                      <div
                        className="substitution-item"
                        key={item.exercise_id || item.id || index}
                      >
                        <div className="substitution-number">
                          {index + 1}
                        </div>

                        <div className="substitution-details">
                          <strong>
                            {item.exercise_name ||
                              item.name ||
                              `Exercise #${item.exercise_id || item.id}`}
                          </strong>

                          <span>
                            {[
                              item.equipment,
                              item.movement_pattern,
                              item.difficulty,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Alternative exercise"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </ResultPanel>
          </div>
        )}
      </section>

      {/* Ranked recommendations */}
      <section className="intelligence-section">
        <div className="intelligence-section-heading">
          <div>
            <div className="eyebrow">PERSONAL RECOMMENDATIONS</div>
            <h2>Ranked Exercises</h2>
            <p>
              Exercises ranked using your available personal response data.
            </p>
          </div>

          <button
            className="intelligence-refresh"
            onClick={loadRankedRecommendations}
            disabled={loadingRanked}
          >
            <RefreshCw
              size={15}
              className={loadingRanked ? "loading-icon" : ""}
            />
            Refresh
          </button>
        </div>

        <ResultPanel
          title="Your Exercise Rankings"
          subtitle="Higher scores indicate a stronger match to your recorded response"
          icon={Trophy}
          loading={loadingRanked}
          error={rankedError}
          isEmpty={ranked.length === 0}
          emptyText="No ranked recommendations available yet. Log workouts and feedback first."
        >
          <div className="ranked-grid">
            {ranked.map((item, index) => {
              const score =
                item.suitability_score ?? item.score;

              return (
                <article
                  className="ranked-card"
                  key={item.exercise_id || item.id || index}
                >
                  <div className="ranked-card-top">
                    <span className="rank-number">
                      #{item.rank || index + 1}
                    </span>

                    <span className="rank-score">
                      {score ?? "—"}
                      <small>/100</small>
                    </span>
                  </div>

                  <h4>
                    {item.exercise_name ||
                      item.name ||
                      `Exercise #${item.exercise_id || item.id}`}
                  </h4>

                  <div className="ranked-track">
                    <span
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(score || 0))
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="ranked-meta">
                    {item.confidence_level && (
                      <span>
                        {item.confidence_level} confidence
                      </span>
                    )}

                    {item.sessions_count !== undefined && (
                      <span>{item.sessions_count} sessions</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </ResultPanel>
      </section>

      {/* Muscle coverage */}
      <section className="intelligence-section">
        <div className="intelligence-section-heading">
          <div>
            <div className="eyebrow">WORKOUT ANALYSIS</div>
            <h2>Muscle Coverage</h2>
            <p>
              See which muscles are trained by each saved workout.
            </p>
          </div>
        </div>

        <div className="intelligence-selector">
          <div className="selector-label">
            <Dumbbell size={17} />
            <label htmlFor="intelligence-workout">
              Select a saved workout
            </label>
          </div>

          <select
            id="intelligence-workout"
            value={selectedWorkoutId}
            onChange={(event) =>
              setSelectedWorkoutId(event.target.value)
            }
          >
            <option value="">Choose a workout</option>

            {workouts.map((workout) => (
              <option key={workout.id} value={workout.id}>
                {workout.muscle_group} — {workout.date} (#{workout.id})
              </option>
            ))}
          </select>

          {workouts.length === 0 && (
            <p className="intelligence-muted">
              No saved workouts found. Create a workout first.
            </p>
          )}
        </div>

        <ResultPanel
          title="Muscle Coverage Analysis"
          subtitle="Primary and secondary muscle involvement"
          icon={Activity}
          loading={loadingCoverage}
          error={coverageError}
          isEmpty={!coverage}
          emptyText="Select a workout to analyse its muscle coverage."
        >
          {coverage && (
            <div className="coverage-content">
              <div className="coverage-summary">
                <Metric
                  label="Workout ID"
                  value={coverage.workout_id}
                />
                <Metric
                  label="Exercises"
                  value={coverage.exercise_count}
                />
                <Metric
                  label="Muscle groups"
                  value={muscleRows.length}
                />
              </div>

              {muscleRows.length > 0 ? (
                <div className="muscle-coverage-grid">
                  {muscleRows.map((row, index) => (
                    <article
                      className="muscle-card"
                      key={row.muscle || row.muscle_name || index}
                    >
                      <h4>
                        {row.muscle || row.muscle_name || "Muscle"}
                      </h4>

                      <div className="muscle-counts">
                        <span>
                          <strong>{row.primary_count ?? 0}</strong>
                          Primary
                        </span>

                        <span>
                          <strong>{row.secondary_count ?? 0}</strong>
                          Secondary
                        </span>
                      </div>

                      {Array.isArray(row.exercises) &&
                        row.exercises.length > 0 && (
                          <div className="muscle-exercises">
                            {row.exercises.map((exercise, i) => (
                              <span key={`${exercise}-${i}`}>
                                {typeof exercise === "string"
                                  ? exercise
                                  : exercise.exercise_name ||
                                    exercise.name ||
                                    "Exercise"}
                              </span>
                            ))}
                          </div>
                        )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="intelligence-muted">
                  No muscle coverage details were returned.
                </p>
              )}

              <div className="redundancy-section">
                <h4>Exercise Redundancy</h4>

                {redundancyPairs.length === 0 ? (
                  <p className="intelligence-muted">
                    No overlapping exercise pairs detected.
                  </p>
                ) : (
                  <div className="redundancy-list">
                    {redundancyPairs.map((pair, index) => (
                      <div
                        className="redundancy-item"
                        key={index}
                      >
                        <span>
                          {pair.exercise_1 ||
                            pair.exercise_a ||
                            pair.first_exercise ||
                            "Exercise A"}
                        </span>

                        <ArrowLeftRight size={15} />

                        <span>
                          {pair.exercise_2 ||
                            pair.exercise_b ||
                            pair.second_exercise ||
                            "Exercise B"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </ResultPanel>
      </section>
    </div>
  );
}

export default ExerciseIntelligence;