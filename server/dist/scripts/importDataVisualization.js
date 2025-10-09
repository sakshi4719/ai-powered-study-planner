"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importDataVisualization = importDataVisualization;
const curriculumService_1 = require("../services/curriculumService");
const prisma_1 = require("../utils/prisma");
const dataVisualizationCurriculum = {
    "subject_name": "Data Visualization",
    "total_subject_hours": 45,
    "prerequisites": [
        "Basics of statistics",
        "database and data analysis"
    ],
    "modules": [
        {
            "module_number": 1,
            "module_name": "Introduction data visualization",
            "module_hours": 10,
            "submodules": [
                {
                    "submodule_number": "1.1",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Introduction to data visualization and its need",
                        "Data analysis lifecycle",
                        "A Visual Revolution",
                        "Various types of visualization with its best practices",
                        "From Visualization to Visual Data Storytelling: An Evolution",
                        "From Visual to Story: Bridging the Gap"
                    ]
                },
                {
                    "submodule_number": "1.2",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Data Fundamentals",
                        "Collecting data",
                        "Preparing Data"
                    ]
                }
            ]
        },
        {
            "module_number": 2,
            "module_name": "Design principles and various charts/plots",
            "module_hours": 6,
            "submodules": [
                {
                    "submodule_number": "2.1",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Gestalt Design principles"
                    ]
                },
                {
                    "submodule_number": "2.2",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Data cleaning using Excel"
                    ]
                },
                {
                    "submodule_number": "2.3",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "The Bar Chart",
                        "The Line Chart",
                        "The Pie and Donut Charts",
                        "The Scatter Plot",
                        "The Packed Bubble Chart",
                        "Box plot",
                        "The Treemap",
                        "Plotting of PDF"
                    ]
                }
            ]
        },
        {
            "module_number": 3,
            "module_name": "Storytelling and Multivariate displays",
            "module_hours": 10,
            "submodules": [
                {
                    "submodule_number": "3.1",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "The Science of Storytelling",
                        "The Power of Stories",
                        "Context in Action",
                        "Exploratory versus Explanatory Analysis",
                        "Structuring Stories",
                        "Audience Analysis for Storytelling",
                        "Steps to Visual Data Storytelling",
                        "The Important Role of Feedback"
                    ]
                },
                {
                    "submodule_number": "3.2",
                    "submodule_name": "Graphical Perception",
                    "submodule_hours": null,
                    "topics": [
                        "Graphical Perception"
                    ]
                }
            ]
        },
        {
            "module_number": 4,
            "module_name": "Geospatial displays",
            "module_hours": 9,
            "submodules": [
                {
                    "submodule_number": "4.1",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "The Heat Map",
                        "Maps",
                        "Connecting to Geographic Data",
                        "Assigning Geographic Roles",
                        "Creating Geographic Hierarchies",
                        "Proportional Symbol Maps",
                        "Choropleth Map"
                    ]
                }
            ]
        },
        {
            "module_number": 5,
            "module_name": "Dashboards, interactive and animated displays",
            "module_hours": 10,
            "submodules": [
                {
                    "submodule_number": "5.1",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Color",
                        "Stepped Color",
                        "Reversed Color",
                        "Color Effects",
                        "Opacity",
                        "Mark Borders",
                        "Halos Mark",
                        "The Truth about Red and Green",
                        "Lines",
                        "Formatting Grid Lines, Zero Lines, and Drop Lines",
                        "Formatting Borders",
                        "Formatting, Shading, and Banding",
                        "Shapes",
                        "Shape Marks Card",
                        "Custom Shapes",
                        "Timelines",
                        "Bar Charts Bar-in- Visualizations",
                        "Likert",
                        "Lollipop Charts",
                        "Word Clouds",
                        "Create dashboard",
                        "Working with dashboard"
                    ]
                },
                {
                    "submodule_number": "5.2",
                    "submodule_name": "",
                    "submodule_hours": null,
                    "topics": [
                        "Any other tool for visualization"
                    ]
                }
            ]
        }
    ]
};
async function importDataVisualization() {
    try {
        console.log('🚀 Starting Data Visualization curriculum import...');
        const curriculumService = new curriculumService_1.CurriculumService();
        const subject = await curriculumService.importCurriculum(dataVisualizationCurriculum);
        console.log('✅ Successfully imported Data Visualization curriculum');
        console.log(`📚 Subject ID: ${subject.id}`);
        console.log(`⏱️  Total Hours: ${subject.totalHours}`);
        console.log(`📋 Prerequisites: ${JSON.stringify(subject.prerequisites)}`);
        // Fetch and display the complete structure
        const fullSubject = await curriculumService.getSubjectById(subject.id);
        console.log(`📖 Modules imported: ${fullSubject.modules.length}`);
        fullSubject.modules.forEach((module) => {
            console.log(`  📝 Module ${module.moduleNumber}: ${module.name} (${module.hours}h)`);
            module.submodules.forEach((submodule) => {
                const topicsCount = Array.isArray(submodule.topics) ? submodule.topics.length : 0;
                const topicsDisplay = Array.isArray(submodule.topics) ? `${topicsCount} topics` : '0 topics or invalid format';
                console.log(`    📄 Submodule ${submodule.submoduleNumber}: ${topicsDisplay}`);
            });
        });
    }
    catch (error) {
        console.error('❌ Failed to import curriculum:', error);
        throw error;
    }
    finally {
        await prisma_1.prisma.$disconnect();
    }
}
// Run the import if this file is executed directly
if (require.main === module) {
    importDataVisualization()
        .then(() => {
        console.log('🎉 Import completed successfully!');
        process.exit(0);
    })
        .catch((error) => {
        console.error('💥 Import failed:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=importDataVisualization.js.map