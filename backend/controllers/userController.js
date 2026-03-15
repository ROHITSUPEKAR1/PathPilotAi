const db = require('../config/db');

exports.getDashboardData = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch latest roadmap
        const [roadmaps] = await db.query(
            'SELECT career, roadmap_json FROM roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
            [userId]
        );

        // Fetch test results
        const [testResults] = await db.query(
            'SELECT score, created_at FROM test_results WHERE user_id = ? ORDER BY created_at ASC',
            [userId]
        );

        let latestRoadmap = null;
        if (roadmaps.length > 0) {
            latestRoadmap = {
                career: roadmaps[0].career,
                roadmapData: roadmaps[0].roadmap_json // it's already a js object if parsed or string if json typed
            };
        }

        // Generate activity chart data based on test results (mocking weeks if few tests)
        let activityData = [];
        if (testResults.length > 0) {
            activityData = testResults.map((tr, index) => ({
                name: `Test ${index + 1}`,
                score: tr.score * 20, // max 5 -> 100
                hours: Math.floor(Math.random() * 10) + 10 // roughly some hours
            }));
        } else {
            // Default dummy data if no tests taken
            activityData = [
                { name: "Week 1", score: 0, hours: 0 },
                { name: "Week 2", score: 0, hours: 0 },
            ];
        }

        // Stats summary
        const avgScore = testResults.length > 0 
            ? Math.round(testResults.reduce((acc, curr) => acc + (curr.score * 20), 0) / testResults.length) 
            : 0;

        const totalHours = activityData.reduce((acc, curr) => acc + curr.hours, 0);

        res.json({
            success: true,
            dashboard: {
                roadmap: latestRoadmap,
                activity: activityData,
                stats: {
                    lessonsDone: testResults.length * 5,
                    totalTests: testResults.length,
                    avgScore: avgScore,
                    totalHours: totalHours
                }
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
    }
};
