import chalk from "chalk";
import { DataTypes, Sequelize, where } from "sequelize";

const sequelize = new Sequelize({
	dialect: "sqlite",
	storage: "./database.sqlite",
	logging: false,
});

const Question = sequelize.define("Question", {
	id: {
		type: DataTypes.INTEGER,
		autoIncrement: true,
		primaryKey: true,
		allowNull: false,
	},
	type: { type: DataTypes.STRING, allowNull: false },
	title: { type: DataTypes.TEXT, allowNull: false },
	titlePureText: { type: DataTypes.TEXT, allowNull: false },
	content: { type: DataTypes.TEXT },
	contentPureText: { type: DataTypes.TEXT },
	answer: { type: DataTypes.TEXT },
	haveAnswer: { type: DataTypes.BOOLEAN, allowNull: false },
});

await sequelize.sync();

export async function addQuestion({
	type,
	title,
	titlePureText,
	content,
	contentPureText,
	answer,
}) {
	var [question, created] = await Question.findOrCreate({
		where: {
			type,
			title,
			titlePureText,
			content: content ? content : null,
			contentPureText: contentPureText ? contentPureText : null,
		},
		defaults: { answer, haveAnswer: Boolean(answer) },
	});
	question.answer = answer;
	question.haveAnswer = Boolean(answer);
	await question.save();
}

export async function getAnswer({ type, title, content }) {
	var question = await Question.findOne({
		where: {
			type,
			title,
			content: content ? content : null,
		},
	});
	if (question) {
		console.log(chalk.cyan("找到答案"));
		return question.answer;
	} else {
		console.log(chalk.yellowBright("未找到答案"));
		return null;
	}
}
