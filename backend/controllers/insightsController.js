const Attendee = require("../models/Attendee");

// Generate AI-powered attendance insights
const generateInsights = async (req, res) => {
  const { eventId } = req.query;
  
  try {
    const filter = eventId ? { eventId } : {};
    
    // Get all attendees with check-in data
    const attendees = await Attendee.find(filter).select('checkInTime department checkedIn');
    
    if (attendees.length === 0) {
      return res.json({
        insights: ["No attendees found for analysis"],
        recommendations: ["Register some attendees to get insights"]
      });
    }

    const checkedInAttendees = attendees.filter(a => a.checkedIn && a.checkInTime);
    const totalAttendees = attendees.length;
    const checkedInCount = checkedInAttendees.length;
    
    // Generate time-based insights
    const timeInsights = generateTimeInsights(checkedInAttendees);
    
    // Generate department insights
    const departmentInsights = generateDepartmentInsights(attendees);
    
    // Generate check-in pattern insights
    const patternInsights = generatePatternInsights(checkedInAttendees);
    
    // Generate recommendations
    const recommendations = generateRecommendations(attendees, checkedInAttendees);
    
    const insights = [
      ...timeInsights,
      ...departmentInsights,
      ...patternInsights
    ];

    res.json({
      insights,
      recommendations,
      summary: {
        totalAttendees,
        checkedInCount,
        checkInRate: totalAttendees > 0 ? ((checkedInCount / totalAttendees) * 100).toFixed(1) : 0,
        analysisDate: new Date()
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate insights", details: err.message });
  }
};

// Generate time-based insights
function generateTimeInsights(checkedInAttendees) {
  if (checkedInAttendees.length === 0) return [];
  
  const insights = [];
  const hourlyStats = {};
  
  // Count check-ins by hour
  checkedInAttendees.forEach(attendee => {
    if (attendee.checkInTime) {
      const hour = attendee.checkInTime.getHours();
      hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
    }
  });
  
  // Find peak hours
  const sortedHours = Object.entries(hourlyStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);
  
  if (sortedHours.length > 0) {
    const [peakHour, peakCount] = sortedHours[0];
    const hour12 = parseInt(peakHour) > 12 ? `${parseInt(peakHour) - 12}:00 PM` : `${parseInt(peakHour)}:00 AM`;
    insights.push(`Peak check-in time: ${peakCount} participants checked in at ${hour12}`);
    
    if (sortedHours.length > 1) {
      const [secondHour, secondCount] = sortedHours[1];
      const hour12Second = parseInt(secondHour) > 12 ? `${parseInt(secondHour) - 12}:00 PM` : `${parseInt(secondHour)}:00 AM`;
      insights.push(`Second busiest time: ${secondCount} participants checked in at ${hour12Second}`);
    }
  }
  
  // Find most active time range
  const timeRanges = {};
  checkedInAttendees.forEach(attendee => {
    if (attendee.checkInTime) {
      const hour = attendee.checkInTime.getHours();
      if (hour >= 9 && hour < 10) timeRanges['9:00-9:59 AM'] = (timeRanges['9:00-9:59 AM'] || 0) + 1;
      else if (hour >= 10 && hour < 11) timeRanges['10:00-10:59 AM'] = (timeRanges['10:00-10:59 AM'] || 0) + 1;
      else if (hour >= 11 && hour < 12) timeRanges['11:00-11:59 AM'] = (timeRanges['11:00-11:59 AM'] || 0) + 1;
      else if (hour >= 13 && hour < 14) timeRanges['1:00-1:59 PM'] = (timeRanges['1:00-1:59 PM'] || 0) + 1;
      else if (hour >= 14 && hour < 15) timeRanges['2:00-2:59 PM'] = (timeRanges['2:00-2:59 PM'] || 0) + 1;
    }
  });
  
  const mostActiveRange = Object.entries(timeRanges).sort(([,a], [,b]) => b - a)[0];
  if (mostActiveRange) {
    insights.push(`Most participants checked in between ${mostActiveRange[0]} (${mostActiveRange[1]} participants)`);
  }
  
  return insights;
}

// Generate department-based insights
function generateDepartmentInsights(attendees) {
  const insights = [];
  const departmentStats = {};
  
  attendees.forEach(attendee => {
    if (!departmentStats[attendee.department]) {
      departmentStats[attendee.department] = { total: 0, checkedIn: 0 };
    }
    departmentStats[attendee.department].total++;
    if (attendee.checkedIn) {
      departmentStats[attendee.department].checkedIn++;
    }
  });
  
  // Find department with highest check-in rate
  const departmentRates = Object.entries(departmentStats).map(([dept, stats]) => ({
    department: dept,
    rate: (stats.checkedIn / stats.total) * 100,
    checkedIn: stats.checkedIn,
    total: stats.total
  })).sort((a, b) => b.rate - a.rate);
  
  if (departmentRates.length > 0) {
    const topDept = departmentRates[0];
    insights.push(`${topDept.department} has the highest check-in rate: ${topDept.rate.toFixed(1)}% (${topDept.checkedIn}/${topDept.total})`);
    
    if (departmentRates.length > 1) {
      const secondDept = departmentRates[1];
      insights.push(`${secondDept.department} follows with ${secondDept.rate.toFixed(1)}% check-in rate`);
    }
  }
  
  return insights;
}

// Generate pattern insights
function generatePatternInsights(checkedInAttendees) {
  const insights = [];
  
  if (checkedInAttendees.length === 0) return insights;
  
  // Check for early birds vs late arrivals
  const earlyCheckIns = checkedInAttendees.filter(attendee => 
    attendee.checkInTime && attendee.checkInTime.getHours() < 9
  ).length;
  
  const onTimeCheckIns = checkedInAttendees.filter(attendee => 
    attendee.checkInTime && attendee.checkInTime.getHours() >= 9 && attendee.checkInTime.getHours() <= 10
  ).length;
  
  const lateCheckIns = checkedInAttendees.filter(attendee => 
    attendee.checkInTime && attendee.checkInTime.getHours() > 10
  ).length;
  
  if (earlyCheckIns > onTimeCheckIns && earlyCheckIns > lateCheckIns) {
    insights.push(`${earlyCheckIns} participants arrived early (before 9 AM), showing high engagement`);
  } else if (onTimeCheckIns > earlyCheckIns && onTimeCheckIns > lateCheckIns) {
    insights.push(`Most participants (${onTimeCheckIns}) arrived on time (9-10 AM), indicating good punctuality`);
  } else if (lateCheckIns > onTimeCheckIns && lateCheckIns > earlyCheckIns) {
    insights.push(`${lateCheckIns} participants arrived after 10 AM, consider earlier event start time`);
  }
  
  // Check-in distribution throughout the day
  const morningCheckIns = checkedInAttendees.filter(attendee => 
    attendee.checkInTime && attendee.checkInTime.getHours() < 12
  ).length;
  
  const afternoonCheckIns = checkedInAttendees.filter(attendee => 
    attendee.checkInTime && attendee.checkInTime.getHours() >= 12
  ).length;
  
  if (morningCheckIns > afternoonCheckIns * 2) {
    insights.push("Strong morning attendance pattern - most participants prefer early check-ins");
  } else if (afternoonCheckIns > morningCheckIns) {
    insights.push("Afternoon check-ins are more popular - consider adjusting event timing");
  }
  
  return insights;
}

// Generate recommendations
function generateRecommendations(allAttendees, checkedInAttendees) {
  const recommendations = [];
  const totalAttendees = allAttendees.length;
  const checkedInCount = checkedInAttendees.length;
  const checkInRate = totalAttendees > 0 ? (checkedInCount / totalAttendees) * 100 : 0;
  
  if (checkInRate < 50) {
    recommendations.push("Consider sending reminder notifications to increase check-in rates");
  }
  
  if (checkedInAttendees.length > 0) {
    const checkInTimes = checkedInAttendees
      .filter(a => a.checkInTime)
      .map(a => a.checkInTime.getHours())
      .sort();
    
    if (checkInTimes.length > 0) {
      const earliest = checkInTimes[0];
      const latest = checkInTimes[checkInTimes.length - 1];
      
      if (latest - earliest > 4) {
        recommendations.push("Wide check-in time span detected - consider staggered arrival times or extended check-in period");
      }
    }
  }
  
  // Department-specific recommendations
  const departmentStats = {};
  allAttendees.forEach(attendee => {
    if (!departmentStats[attendee.department]) {
      departmentStats[attendee.department] = { total: 0, checkedIn: 0 };
    }
    departmentStats[attendee.department].total++;
    if (attendee.checkedIn) {
      departmentStats[attendee.department].checkedIn++;
    }
  });
  
  const lowAttendanceDepts = Object.entries(departmentStats)
    .filter(([, stats]) => (stats.checkedIn / stats.total) < 0.5)
    .map(([dept]) => dept);
  
  if (lowAttendanceDepts.length > 0) {
    recommendations.push(`Low attendance in ${lowAttendanceDepts.join(', ')} - consider department-specific outreach`);
  }
  
  if (recommendations.length === 0) {
    recommendations.push("Great attendance patterns! Consider expanding the event based on this success");
  }
  
  return recommendations;
}

module.exports = {
  generateInsights
};
