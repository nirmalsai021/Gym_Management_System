import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import api from '../services/api';

const CustomerDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dailyStats, setDailyStats] = useState({});
  const [workouts, setWorkouts] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({
    exercises: [{ name: '', sets: '', reps: '', weight: '' }],
    duration: '',
    notes: '',
    age: ''
  });

  // Predefined gym exercises with calorie rates (calories per minute)
  const gymExercises = [
    { name: 'Push-ups', calories: 8 },
    { name: 'Pull-ups', calories: 10 },
    { name: 'Squats', calories: 8 },
    { name: 'Lunges', calories: 7 },
    { name: 'Burpees', calories: 12 },
    { name: 'Plank', calories: 5 },
    { name: 'Deadlifts', calories: 9 },
    { name: 'Bench Press', calories: 6 },
    { name: 'Bicep Curls', calories: 4 },
    { name: 'Tricep Dips', calories: 6 },
    { name: 'Shoulder Press', calories: 5 },
    { name: 'Lat Pulldown', calories: 6 },
    { name: 'Leg Press', calories: 7 },
    { name: 'Calf Raises', calories: 3 },
    { name: 'Mountain Climbers', calories: 10 },
    { name: 'Jumping Jacks', calories: 8 },
    { name: 'Treadmill Running', calories: 10 },
    { name: 'Stationary Bike', calories: 8 },
    { name: 'Elliptical', calories: 9 },
    { name: 'Rowing Machine', calories: 11 },
    { name: 'Battle Ropes', calories: 12 },
    { name: 'Kettlebell Swings', calories: 10 },
    { name: 'Box Jumps', calories: 11 },
    { name: 'Russian Twists', calories: 6 },
    { name: 'Leg Raises', calories: 5 }
  ];

  const exerciseCalories = gymExercises.reduce((acc, exercise) => {
    acc[exercise.name.toLowerCase()] = exercise.calories;
    return acc;
  }, { 'default': 5 });

  const calculateCalories = () => {
    if (!workoutForm.duration) return 0;
    
    const duration = parseInt(workoutForm.duration);
    const age = parseInt(workoutForm.age) || 25;
    let totalCalories = 0;
    
    // Age-based calorie multiplier
    let ageMultiplier = 1.0;
    if (age < 25) ageMultiplier = 1.1;
    else if (age > 40) ageMultiplier = 0.9;
    
    if (workoutForm.exercises.length > 0) {
      workoutForm.exercises.forEach(exercise => {
        if (exercise.name) {
          const exerciseName = exercise.name.toLowerCase();
          let caloriesPerMin = exerciseCalories.default;
          
          // Find matching exercise type
          Object.keys(exerciseCalories).forEach(key => {
            if (exerciseName.includes(key)) {
              caloriesPerMin = exerciseCalories[key];
            }
          });
          
          totalCalories += caloriesPerMin * (duration / workoutForm.exercises.length) * ageMultiplier;
        }
      });
    } else {
      totalCalories = exerciseCalories.default * duration * ageMultiplier;
    }
    
    return Math.round(totalCalories);
  };
  const { logout, user } = useAuth();

  useEffect(() => {
    fetchDailyStats();
    fetchWorkouts();
    fetchAttendance();
    checkTodayAttendance();
  }, []);

  const fetchDailyStats = async () => {
    try {
      const response = await api.get('/workouts/daily-stats');
      setDailyStats(response.data);
    } catch (error) {
      console.error('Error fetching daily stats:', error);
    }
  };

  const fetchWorkouts = async () => {
    try {
      const response = await api.get('/workouts');
      setWorkouts(response.data);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const response = await api.get('/attendance');
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const checkTodayAttendance = async () => {
    const today = new Date().toDateString();
    const todayAttendance = attendance.find(a => 
      new Date(a.date).toDateString() === today && !a.checkOut
    );
    setCheckedIn(!!todayAttendance);
  };

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/checkin');
      setCheckedIn(true);
      fetchAttendance();
    } catch (error) {
      alert(error.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.put('/attendance/checkout');
      setCheckedIn(false);
      fetchAttendance();
    } catch (error) {
      alert(error.response?.data?.message || 'Check-out failed');
    }
  };

  const handleWorkoutSubmit = async (e) => {
    e.preventDefault();
    const caloriesBurned = calculateCalories();
    
    try {
      await api.post('/workouts', {
        ...workoutForm,
        caloriesBurned
      });
      setWorkoutForm({
        exercises: [{ name: '', sets: '', reps: '', weight: '' }],
        duration: '',
        notes: '',
        age: ''
      });
      fetchWorkouts();
      fetchDailyStats();
      alert('Workout added successfully!');
    } catch (error) {
      alert('Error adding workout');
    }
  };

  const addExercise = () => {
    setWorkoutForm({
      ...workoutForm,
      exercises: [...workoutForm.exercises, { name: '', sets: '', reps: '', weight: '' }]
    });
  };

  const updateExercise = (index, field, value) => {
    const newExercises = [...workoutForm.exercises];
    newExercises[index][field] = value;
    setWorkoutForm({ ...workoutForm, exercises: newExercises });
  };

  const renderDashboard = () => (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{dailyStats.totalWorkouts || 0}</h3>
          <p>Today's Workouts</p>
        </div>
        <div className="stat-card">
          <h3>{dailyStats.totalCalories || 0}</h3>
          <p>Calories Burned Today</p>
        </div>
        <div className="stat-card">
          <h3>{dailyStats.totalDuration || 0}</h3>
          <p>Minutes Exercised</p>
        </div>
        <div className="stat-card">
          <h3>{attendance.length}</h3>
          <p>Total Gym Visits</p>
        </div>
      </div>

      <div className="card customer-card">
        <h3 style={{color: '#667eea'}}>🚪 Gym Check-in/out</h3>
        <div style={{ textAlign: 'center' }}>
          {!checkedIn ? (
            <button className="btn btn-success" onClick={handleCheckIn}>
              Check In to Gym
            </button>
          ) : (
            <button className="btn btn-danger" onClick={handleCheckOut}>
              Check Out from Gym
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderWorkouts = () => (
    <div>
      <div className="card customer-card">
        <h3 style={{color: '#667eea'}}>➕ Add New Workout</h3>
        <form onSubmit={handleWorkoutSubmit}>
          <h4>Exercises</h4>
          {workoutForm.exercises.map((exercise, index) => (
            <div key={index} className="form-inline">
              <div className="form-group">
                <label>Exercise</label>
                <select
                  value={exercise.name}
                  onChange={(e) => updateExercise(index, 'name', e.target.value)}
                  required
                >
                  <option value="">Select Exercise</option>
                  {gymExercises.map((ex, i) => (
                    <option key={i} value={ex.name}>{ex.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Sets</label>
                <input
                  type="number"
                  value={exercise.sets}
                  onChange={(e) => updateExercise(index, 'sets', e.target.value)}
                  placeholder="Sets"
                />
              </div>
              <div className="form-group">
                <label>Reps</label>
                <input
                  type="number"
                  value={exercise.reps}
                  onChange={(e) => updateExercise(index, 'reps', e.target.value)}
                  placeholder="Reps"
                />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  value={exercise.weight}
                  onChange={(e) => updateExercise(index, 'weight', e.target.value)}
                  placeholder="Weight"
                />
              </div>
            </div>
          ))}
          <button type="button" onClick={addExercise} className="btn btn-small">
            Add Exercise
          </button>

          <div className="form-inline">
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                value={workoutForm.age}
                onChange={(e) => setWorkoutForm({...workoutForm, age: e.target.value})}
                placeholder="Age"
                required
              />
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                value={workoutForm.duration}
                onChange={(e) => setWorkoutForm({...workoutForm, duration: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Estimated Calories</label>
              <input
                type="number"
                value={calculateCalories()}
                readOnly
                style={{backgroundColor: '#f5f5f5', cursor: 'not-allowed'}}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <input
              type="text"
              value={workoutForm.notes}
              onChange={(e) => setWorkoutForm({...workoutForm, notes: e.target.value})}
              placeholder="Workout notes"
            />
          </div>

          <button type="submit" className="btn">Add Workout</button>
        </form>
      </div>

      <div className="card customer-card">
        <h3 style={{color: '#667eea'}}>📊 Recent Workouts</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Duration</th>
              <th>Calories</th>
              <th>Exercises</th>
            </tr>
          </thead>
          <tbody>
            {workouts.length > 0 ? (
              workouts.slice(0, 10).map(workout => (
                <tr key={workout._id}>
                  <td>{new Date(workout.date).toLocaleDateString()}</td>
                  <td>{workout.duration} min</td>
                  <td>{workout.caloriesBurned}</td>
                  <td>{workout.exercises.length} exercises</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{textAlign: 'center', color: '#999'}}>No workouts recorded</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="card customer-card">
      <h3 style={{color: '#667eea'}}>📈 Monthly Progress Report</h3>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{workouts.length}</h3>
          <p>Total Workouts</p>
        </div>
        <div className="stat-card">
          <h3>{workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0)}</h3>
          <p>Total Calories Burned</p>
        </div>
        <div className="stat-card">
          <h3>{workouts.reduce((sum, w) => sum + (w.duration || 0), 0)}</h3>
          <p>Total Minutes</p>
        </div>
        <div className="stat-card">
          <h3>{attendance.length}</h3>
          <p>Gym Visits</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard customer-dashboard">
      <div className="sidebar customer-sidebar">
        <h3 style={{color: '#667eea'}}>🏋️ Customer Portal</h3>
        <p style={{color: '#764ba2'}}>Welcome, {user?.name}</p>
        <p style={{fontSize: '12px', color: '#888'}}>ID: {user?.membershipId}</p>

        <ul>
          <li>
            <button 
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'workouts' ? 'active' : ''}
              onClick={() => setActiveTab('workouts')}
            >
              Workout Tracking
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'progress' ? 'active' : ''}
              onClick={() => setActiveTab('progress')}
            >
              Progress Report
            </button>
          </li>
          <li>
            <button onClick={logout}>Logout</button>
          </li>
        </ul>
      </div>
      
      <div className="main-content customer-content">
        <h2 style={{color: '#667eea', borderBottom: '2px solid #667eea', paddingBottom: '10px'}}>🎆 My Fitness Journey</h2>
        
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workouts' && renderWorkouts()}
        {activeTab === 'progress' && renderProgress()}
      </div>
    </div>
  );
};

export default CustomerDashboard;