import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [customers, setCustomers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    todayAttendance: 0,
    activeMembers: 0,
    monthlyRevenue: 0,
    totalWorkouts: 0,
    totalCalories: 0
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const { logout, user } = useAuth();

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      await fetchCustomers();
      await fetchAttendance();
      await fetchWorkouts();
      setLoading(false);
    };
    initializeData();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchStats();
    }
  }, [customers, attendance, workouts, loading]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const response = await api.get('/attendance/all');
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      // Fallback to regular attendance endpoint
      try {
        const fallbackResponse = await api.get('/attendance');
        setAttendance(fallbackResponse.data);
      } catch (fallbackError) {
        console.error('Fallback attendance fetch failed:', fallbackError);
      }
    }
  };

  const fetchWorkouts = async () => {
    try {
      const response = await api.get('/workouts/all');
      setWorkouts(response.data);
    } catch (error) {
      console.error('Error fetching workouts:', error);
      // Fallback to regular workouts endpoint
      try {
        const fallbackResponse = await api.get('/workouts');
        setWorkouts(fallbackResponse.data);
      } catch (fallbackError) {
        console.error('Fallback workouts fetch failed:', fallbackError);
      }
    }
  };

  const fetchStats = () => {
    const today = new Date();
    
    const todayAttendance = attendance.filter(a => 
      new Date(a.date).toDateString() === today.toDateString()
    );
    
    const thisMonthWorkouts = workouts.filter(w => {
      const workoutDate = new Date(w.date);
      return workoutDate.getMonth() === today.getMonth() && 
             workoutDate.getFullYear() === today.getFullYear();
    });
    
    const monthlyRevenue = customers.reduce((total, customer) => {
      const membershipPrice = customer.membershipType === 'vip' ? 2000 : 
                             customer.membershipType === 'premium' ? 1500 : 1000;
      return total + membershipPrice;
    }, 0);
    
    setStats({
      totalCustomers: customers.length,
      todayAttendance: todayAttendance.length,
      activeMembers: customers.filter(c => c.isActive).length,
      monthlyRevenue,
      totalWorkouts: thisMonthWorkouts.length,
      totalCalories: thisMonthWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0)
    });
  };

  const renderCustomers = () => (
    <div className="card admin-card">
      <h3 style={{color: '#764ba2'}}>👥 Customer Management</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Membership ID</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Membership Type</th>
            <th>Join Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer._id}>
              <td>
                <strong>{customer.name}</strong>
                <br />
                <small style={{color: '#666'}}>{customer.membershipId}</small>
              </td>
              <td>{customer.membershipId}</td>
              <td>{customer.email}</td>
              <td>{customer.phone || 'N/A'}</td>
              <td>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  background: customer.membershipType === 'vip' ? '#e8f5e8' : 
                            customer.membershipType === 'premium' ? '#fff3cd' : '#e2e3e5',
                  color: customer.membershipType === 'vip' ? '#155724' : 
                        customer.membershipType === 'premium' ? '#856404' : '#383d41'
                }}>
                  {customer.membershipType?.toUpperCase()}
                </span>
                <br />
                <small style={{color: '#666'}}>
                  ₹{customer.membershipType === 'vip' ? '2000' : 
                     customer.membershipType === 'premium' ? '1500' : '1000'}/month
                </small>
              </td>
              <td>{new Date(customer.joinDate).toLocaleDateString()}</td>
              <td>
                <span style={{
                  color: customer.isActive ? 'green' : 'red',
                  fontWeight: 'bold'
                }}>
                  {customer.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAttendance = () => (
    <div className="card admin-card">
      <h3 style={{color: '#764ba2'}}>📊 Attendance Tracking</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {attendance.slice(0, 20).filter(record => record.userId?.name).map(record => (
            <tr key={record._id}>
              <td>{record.userId?.name}</td>
              <td>{new Date(record.date).toLocaleDateString()}</td>
              <td>{new Date(record.checkIn).toLocaleTimeString()}</td>
              <td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : 'Still in'}</td>
              <td>{record.duration ? `${record.duration} min` : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderDashboard = () => (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalCustomers}</h3>
          <p>Total Customers</p>
        </div>
        <div className="stat-card">
          <h3>{stats.todayAttendance}</h3>
          <p>Today's Attendance</p>
        </div>
        <div className="stat-card">
          <h3>{stats.activeMembers}</h3>
          <p>Active Members</p>
        </div>
        <div className="stat-card">
          <h3>₹{stats.monthlyRevenue}</h3>
          <p>Monthly Revenue</p>
        </div>
      </div>
      
      <div className="card admin-card">
        <h3 style={{color: '#764ba2'}}>📊 Today's Overview</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>{stats.totalWorkouts}</h3>
            <p>This Month's Workouts</p>
          </div>
          <div className="stat-card">
            <h3>{stats.totalCalories}</h3>
            <p>Total Calories Burned</p>
          </div>
        </div>
      </div>
      

    </div>
  );

  const renderReports = () => {
    const monthlyData = getMonthlyReport();
    const individualReports = getIndividualReports();
    
    return (
      <div>
        <div className="card admin-card">
          <h3 style={{color: '#764ba2'}}>📈 Monthly Reports</h3>
          <div style={{marginBottom: '20px'}}>
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              style={{marginRight: '10px', padding: '8px'}}
            >
              {Array.from({length: 12}, (_, i) => (
                <option key={i+1} value={i+1}>
                  {new Date(0, i).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              style={{padding: '8px'}}
            >
              {[2023, 2024, 2025].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{monthlyData.totalAttendance}</h3>
              <p>Monthly Attendance</p>
            </div>
            <div className="stat-card">
              <h3>{monthlyData.totalWorkouts}</h3>
              <p>Total Workouts</p>
            </div>
            <div className="stat-card">
              <h3>{monthlyData.avgWorkoutsPerCustomer}</h3>
              <p>Avg Workouts/Customer</p>
            </div>
            <div className="stat-card">
              <h3>{monthlyData.totalCalories}</h3>
              <p>Total Calories Burned</p>
            </div>
          </div>
        </div>


      </div>
    );
  };

  const renderPerformance = () => {
    const performanceData = getPerformanceData();
    
    return (
      <div>
        <div className="card admin-card">
          <h3 style={{color: '#764ba2'}}>🎯 Customer Performance Monitoring</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Workout Consistency</th>
                <th>Avg Calories/Session</th>
                <th>Total Workouts</th>
                <th>Total Calories Burned</th>
                <th>Individual Workouts</th>
                <th>Performance Trend</th>
              </tr>
            </thead>
            <tbody>
              {performanceData.filter(customer => customer.name).map(customer => {
                const customerWorkouts = workouts.filter(w => 
                  (w.userId === customer.id || w.userId?._id === customer.id)
                );
                const totalCaloriesBurned = customerWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
                
                return (
                  <tr key={customer.id}>
                    <td>{customer.name}</td>
                    <td>
                      <span style={{color: customer.consistency > 70 ? 'green' : customer.consistency > 40 ? 'orange' : 'red'}}>
                        {customer.consistency}%
                      </span>
                    </td>
                    <td>{customer.avgCalories}</td>
                    <td>{customer.totalWorkouts}</td>
                    <td>{totalCaloriesBurned}</td>
                    <td>
                      <div style={{maxHeight: '100px', overflowY: 'auto', fontSize: '12px'}}>
                        {customerWorkouts.slice(0, 5).map((workout, idx) => (
                          <div key={idx} style={{marginBottom: '2px'}}>
                            {new Date(workout.date).toLocaleDateString()}: {workout.caloriesBurned || 0} cal
                          </div>
                        ))}
                        {customerWorkouts.length > 5 && <div>...and {customerWorkouts.length - 5} more</div>}
                      </div>
                    </td>
                    <td>
                      <span style={{color: customer.trend === 'up' ? 'green' : customer.trend === 'down' ? 'red' : 'orange'}}>
                        {customer.trend === 'up' ? '📈' : customer.trend === 'down' ? '📉' : '➡️'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const getMonthlyReport = () => {
    const monthlyAttendance = attendance.filter(a => {
      const date = new Date(a.date);
      return date.getMonth() + 1 === selectedMonth && date.getFullYear() === selectedYear;
    });
    
    const monthlyWorkouts = workouts.filter(w => {
      const date = new Date(w.date);
      return date.getMonth() + 1 === selectedMonth && date.getFullYear() === selectedYear;
    });
    
    return {
      totalAttendance: monthlyAttendance.length,
      totalWorkouts: monthlyWorkouts.length,
      avgWorkoutsPerCustomer: customers.length > 0 ? Math.round(monthlyWorkouts.length / customers.length) : 0,
      totalCalories: monthlyWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0)
    };
  };

  const getIndividualReports = () => {
    return customers.map(customer => {
      const customerAttendance = attendance.filter(a => {
        const date = new Date(a.date);
        return a.userId === customer._id && 
               date.getMonth() + 1 === selectedMonth && 
               date.getFullYear() === selectedYear;
      });
      
      const customerWorkouts = workouts.filter(w => {
        const date = new Date(w.date);
        return w.userId === customer._id && 
               date.getMonth() + 1 === selectedMonth && 
               date.getFullYear() === selectedYear;
      });
      
      return {
        id: customer._id,
        name: customer.name,
        membershipId: customer.membershipId,
        totalWorkouts: customerWorkouts.length,
        totalCalories: customerWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0),
        totalDuration: customerWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0),
        attendanceDays: customerAttendance.length,
        workouts: customerWorkouts.sort((a, b) => new Date(b.date) - new Date(a.date))
      };
    }).filter(customer => customer.totalWorkouts > 0 || customer.attendanceDays > 0);
  };

  const getPerformanceData = () => {
    return customers.map(customer => {
      const customerWorkouts = workouts.filter(w => 
        w.userId === customer._id || w.userId?._id === customer._id
      );
      const recentWorkouts = customerWorkouts.slice(-10);
      const olderWorkouts = customerWorkouts.slice(-20, -10);
      
      const avgCalories = customerWorkouts.length > 0 
        ? Math.round(customerWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0) / customerWorkouts.length)
        : 0;
      
      const recentAvg = recentWorkouts.length > 0
        ? recentWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0) / recentWorkouts.length
        : 0;
      
      const olderAvg = olderWorkouts.length > 0
        ? olderWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0) / olderWorkouts.length
        : 0;
      
      let trend = 'stable';
      if (recentAvg > olderAvg * 1.1) trend = 'up';
      else if (recentAvg < olderAvg * 0.9) trend = 'down';
      
      // Calculate consistency based on workouts in last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentWorkouts30Days = customerWorkouts.filter(w => new Date(w.date) >= thirtyDaysAgo);
      const consistency = Math.min(100, Math.round((recentWorkouts30Days.length / 30) * 100 * 3.33)); // Assuming 3 workouts per week is 100%
      
      return {
        id: customer._id,
        name: customer.name,
        consistency: Math.max(0, consistency),
        avgCalories,
        totalWorkouts: customerWorkouts.length,
        trend
      };
    });
  };

  return (
    <div className="dashboard admin-dashboard">
      <div className="sidebar admin-sidebar">
        <h3 style={{color: '#764ba2'}}>🛡️ Admin Panel</h3>
        <p style={{color: '#667eea'}}>Welcome, {user?.name}</p>
        <p style={{fontSize: '12px', color: '#888'}}>Administrator Access</p>
        <ul>
          <li>
            <button 
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => setActiveTab('dashboard')}
            >
              📊 Dashboard
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'customers' ? 'active' : ''}
              onClick={() => setActiveTab('customers')}
            >
              👥 Customer Management
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'attendance' ? 'active' : ''}
              onClick={() => setActiveTab('attendance')}
            >
              📅 Attendance Tracking
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'reports' ? 'active' : ''}
              onClick={() => setActiveTab('reports')}
            >
              📈 Monthly Reports
            </button>
          </li>
          <li>
            <button 
              className={activeTab === 'performance' ? 'active' : ''}
              onClick={() => setActiveTab('performance')}
            >
              🎯 Performance Monitoring
            </button>
          </li>
          <li>
            <button onClick={logout}>🚪 Logout</button>
          </li>
        </ul>
      </div>
      
      <div className="main-content admin-content">
        <h2 style={{color: '#764ba2', borderBottom: '2px solid #764ba2', paddingBottom: '10px'}}>🏢 Admin Dashboard - Gym Management System</h2>
        
        {loading ? (
          <div style={{textAlign: 'center', padding: '50px'}}>
            <h3>Loading admin dashboard...</h3>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'customers' && renderCustomers()}
            {activeTab === 'attendance' && renderAttendance()}
            {activeTab === 'reports' && renderReports()}
            {activeTab === 'performance' && renderPerformance()}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;