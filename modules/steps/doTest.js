import {
    answerFillInTheBlank,
    answerMultipleChoice,
    answerSingleChoice,
    answerTrueOrFalse,
    getCorrectNum,
    getFillInTheBlankAnswer,
    getMultipleChoiceAnswer,
    getQuestionType,
    getSingleChoiceAnswer,
    getTrueOrFalseAnswer,
    hasNextQuestion,
    nextQuestion,
    parseFillInTheBlank,
    parseMultipleChoice,
    parseSingleChoice,
    parseTrueOrFalse,
    submitTest,
    waitForQuestionLoad,
} from "./mainProcess.js";
import { pressAnyKeyToContinue, sleep, waitAndClick } from "../utils.js";
import { addQuestion, getAnswer } from "../database.js";
import chalk from "chalk";

export async function doTest(page) {
    var allQuestion = [];
    var allHasAnswer = true;
    //进入测验
    console.log("进入测验");
    await waitAndClick(
        page,
        "#learn-page-scroll > div > div.right-section-outer > div.right-section > div.SimplifiedMasteryLevel > div > button"
    );
    //获取试题&回答
    var lastQuestion;
    while (true) {
        //等待题目加载
        lastQuestion = await waitForQuestionLoad(page, lastQuestion);
        //题型
        var questionType = await getQuestionType(page);
        if (questionType == "unknown") {
            throw new Error(`未知的题目类型: ${questionType}`);
        }
        //解析题目内容
        var question = undefined;
        switch (questionType) {
            case "singleChoice": {
                question = await parseSingleChoice(page);
                break;
            }
            case "trueOrFalse": {
                question = await parseTrueOrFalse(page);
                break;
            }
            case "multipleChoice": {
                question = await parseMultipleChoice(page);
                break;
            }
            case "fillInTheBlank": {
                question = await parseFillInTheBlank(page);
                break;
            }
            default: {
                throw new Error(`未知的题目类型: ${questionType}`);
            }
        }
        console.log(question);
        var answer = await getAnswer(question);
        if (!answer) {
            allHasAnswer = false;
        }
        //回答问题
        switch (questionType) {
            case "singleChoice": {
                if (!answer) {
                    answer = JSON.parse(question.content)[0];
                }
                await answerSingleChoice(page, answer);
                break;
            }
            case "trueOrFalse": {
                if (!answer) {
                    answer = JSON.parse(question.content)[0];
                }
                await answerTrueOrFalse(page, answer);
                break;
            }
            case "multipleChoice": {
                if (!answer) {
                    answer = JSON.stringify([JSON.parse(question.content)[0]]);
                }
                await answerMultipleChoice(page, answer);
                break;
            }
            case "fillInTheBlank": {
                if (!answer) {
                    answer = ((Math.random() - 0.5) * 10000).toString();
                }
                await answerFillInTheBlank(page, answer);
                break;
            }
            default: {
                throw new Error(`未知的题目类型: ${questionType}`);
            }
        }
        allQuestion.push(question);
        //todo
        await pressAnyKeyToContinue();
        //下一题
        console.log("\n\n\n");
        if (await hasNextQuestion(page)) {
            await nextQuestion(page);
        } else {
            await submitTest(page);
            break;
        }
    }
    //等待&获取分数
    var score = await getCorrectNum(page);
    //查看答案
    console.log("查看答案");
    await waitAndClick(
        page,
        "div.line1-left > div.line1-count > div.line1-count-link"
    );
    //等待答案页面加载
    await page.waitForSelector(".quest-type");
    await sleep(3000);
    //获取答案
    console.log("获取答案");
    for (var i = 0; i < allQuestion.length; i++) {
        switch (allQuestion[i].type) {
            case "singleChoice": {
                allQuestion[i].answer = await getSingleChoiceAnswer(
                    page,
                    `div.inner-content > div.left-box > div:nth-child(${i + 1})`
                );
                if (
                    JSON.parse(allQuestion[i].content).indexOf(
                        allQuestion[i].answer
                    ) == -1
                ) {
                    console.log("#####");
                    console.log(allQuestion[i]);
                    console.log(allQuestion[i].answer);
                    throw new Error("答案与选项不匹配");
                }
                break;
            }
            case "trueOrFalse": {
                allQuestion[i].answer = await getTrueOrFalseAnswer(
                    page,
                    `div.inner-content > div.left-box > div:nth-child(${i + 1})`
                );
                break;
            }
            case "multipleChoice": {
                allQuestion[i].answer = await getMultipleChoiceAnswer(
                    page,
                    `div.inner-content > div.left-box > div:nth-child(${i + 1})`
                );
                break;
            }
            case "fillInTheBlank": {
                allQuestion[i].answer = await getFillInTheBlankAnswer(
                    page,
                    `div.inner-content > div.left-box > div:nth-child(${i + 1})`
                );
                break;
            }
            default: {
                throw new Error(`未知的题目类型: ${questionType}`);
            }
        }
    }
    console.log("获取答案完成");
    console.log("正在加入数据库");
    for (var question of allQuestion) {
        await addQuestion(question);
    }
    console.log("已加入数据库");
    //todo
    await pressAnyKeyToContinue();
    console.log("退出解析");
    await waitAndClick(page, "div.header > div.right > div.close-btn");
    return { score, allHasAnswer };
}
