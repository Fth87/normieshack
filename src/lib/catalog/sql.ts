import type { Seed } from './index';

// All from LeetCode SQL 50. [slug, title, level, topic, number, hint]
const rows: [string, string, Seed['level'], string, number, string][] = [
	['recyclable-and-low-fat-products', 'Recyclable and Low Fat Products', 'E', 'Filter', 1757, 'Two conditions must both be true.'],
	['find-customer-referee', 'Find Customer Referee', 'E', 'NULL', 584, 'What does NULL <> 2 return? Rows with an empty referee are easy to lose.'],
	['article-views-i', 'Article Views I', 'E', 'Filter', 1148, 'The author and the viewer are the same person, and the result must have no duplicates.'],
	['replace-employee-id-with-the-unique-identifier', 'Replace Employee ID With The Unique Identifier', 'E', 'Join', 1378, 'Employees without a match must still appear.'],
	['customer-who-visited-but-did-not-make-any-transactions', 'Customer Who Visited but Did Not Make Any Transactions', 'E', 'Join', 1581, 'Join first, then keep the rows without a match.'],
	['rising-temperature', 'Rising Temperature', 'E', 'Join', 197, 'Join the table with itself on the date, not on the id.'],
	['average-selling-price', 'Average Selling Price', 'E', 'Aggregation', 1251, 'This average is weighted by units sold. What about products that have not sold yet?'],
	['project-employees-i', 'Project Employees I', 'E', 'Aggregation', 1075, 'Join, group by project, then round.'],
	['queries-quality-and-percentage', 'Queries Quality and Percentage', 'E', 'Aggregation', 1211, 'A percentage can be computed as the average of 0 and 1 values.'],
	['students-and-examinations', 'Students and Examinations', 'E', 'Join', 1280, 'Build every pair of student and subject first.'],
	['second-highest-salary', 'Second Highest Salary', 'M', 'Subquery', 176, 'Equal salaries count once, and an empty result must become NULL.'],
	['managers-with-at-least-5-direct-reports', 'Managers with at Least 5 Direct Reports', 'M', 'Aggregation', 570, 'Count the reports per manager, filter the groups, then fetch the names.'],
	['confirmation-rate', 'Confirmation Rate', 'M', 'Aggregation', 1934, 'Users with no requests still appear, with a value of 0.'],
	['monthly-transactions-i', 'Monthly Transactions I', 'M', 'Aggregation', 1193, 'One GROUP BY with several conditional counts inside.'],
	['immediate-food-delivery-ii', 'Immediate Food Delivery II', 'M', 'Subquery', 1174, 'Find each customer\'s first order before computing the percentage.'],
	['game-play-analysis-iv', 'Game Play Analysis IV', 'M', 'Subquery', 550, 'Start from each player\'s first login date, then check the day after it.'],
	['product-price-at-a-given-date', 'Product Price at a Given Date', 'M', 'Window', 1164, 'Take the last change before that date. Products that never changed keep the initial price.'],
	['last-person-to-fit-in-the-bus', 'Last Person to Fit in the Bus', 'M', 'Window', 1204, 'Compute a running total of weight in boarding order.'],
	['consecutive-numbers', 'Consecutive Numbers', 'M', 'Window', 180, 'Compare each row with the two rows next to it.'],
	['restaurant-growth', 'Restaurant Growth', 'M', 'Window', 1321, 'Sum per day first, then build the 7-day window.'],
	['movie-rating', 'Movie Rating', 'M', 'Aggregation', 1341, 'These are two separate questions whose results are stacked.'],
	['friend-requests-ii-who-has-the-most-friends', 'Friend Requests II: Who Has the Most Friends', 'M', 'Aggregation', 602, 'Friendship goes both ways. Stack the two columns into one.'],
	['department-top-three-salaries', 'Department Top Three Salaries', 'H', 'Window', 185, 'The top three distinct salaries, not three people. Which ranking function fits?']
];

export const sql: Seed[] = rows.map(([id, title, level, topic, number, hint]) => ({
	id,
	title,
	level,
	topic,
	number,
	hint,
	url: `https://leetcode.com/problems/${id}/`
}));
