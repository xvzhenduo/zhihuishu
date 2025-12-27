import { sleep, waitAndClick } from "../utils.js";

export async function waitForQuestionBankLoad(page) {
    console.log("等待题库加载中");
    //等待页面加载
    await page.waitForSelector(
        "#learn-page-scroll > div > div.right-section-outer > div.right-section > div.SimplifiedMasteryLevel > div > button"
    );
    //等待题库加载
    var startTime = Date.now();
    while (true) {
        var questionBankBtnText = await page.evaluate(() => {
            return document.querySelector(
                "#learn-page-scroll > div > div.right-section-outer > div.right-section > div.SimplifiedMasteryLevel > div > button"
            ).innerText;
        });
        if (questionBankBtnText.indexOf("去提升") != -1) {
            return true;
        } else if (Date.now() - startTime > 60000) {
            return false;
        }
        await sleep(500);
    }
    console.log("题库加载完成");
}

export async function waitForQuestionLoad(page, lastQuestion) {
    console.log("等待题目加载");
    //等待题目变化
    if (lastQuestion) {
        while (true) {
            var currentQuestion = await page.evaluate(() => {
                return document
                    .querySelector(
                        "div.el-scrollbar__wrap > div > div > div.questionName > div.centent-pre"
                    )
                    .innerHTML.replaceAll(
                        / data-tag-offset="\d+" data-tag-self="\d+"/g,
                        ""
                    );
            });
            if (currentQuestion != lastQuestion) {
                break;
            }
            await sleep(500);
        }
    }
    //等待题型文字
    await page.waitForSelector(" div.questionName > div.questionTitle > span");
    //等待题干文字
    await page.waitForSelector("div.questionName > div.centent-pre > pre");
    console.log("题目加载完成");
    return await page.evaluate(() => {
        return document
            .querySelector(
                "div.el-scrollbar__wrap > div > div > div.questionName > div.centent-pre"
            )
            .innerHTML.replaceAll(
                / data-tag-offset="\d+" data-tag-self="\d+"/g,
                ""
            );
    });
}

export async function getQuestionType(page) {
    console.log("获取题目题型");
    var result;
    var questionTypeText = await page.evaluate(() => {
        return document.querySelector(
            "div.el-scrollbar > div.el-scrollbar__wrap > div > div > div.questionName > div.questionTitle"
        ).innerText;
    });
    console.log(`题目:${questionTypeText}`);
    if (questionTypeText.indexOf("单选题") != -1) {
        result = "singleChoice";
    } else if (questionTypeText.indexOf("判断题") != -1) {
        result = "trueOrFalse";
    } else if (questionTypeText.indexOf("多选题") != -1) {
        result = "multipleChoice";
    } else if (questionTypeText.indexOf("填空客观题") != -1) {
        result = "fillInTheBlank";
    } else {
        result = "unknown";
    }
    console.log(`题型:${result}`);
    return result;
}

export async function hasNextQuestion(page) {
    console.log("检测是否还有下一题");
    var startTime = Date.now();
    while (true) {
        var nextBtnClassName = await page.evaluate(() => {
            return document.querySelector(
                "div.ETC-left > div.pre-next > span.next-topic"
            ).className;
        });
        //有下一题
        if (nextBtnClassName.indexOf("noNext") != -1) {
            if (Date.now() - startTime > 5000) {
                console.log("最后一题");
                return false;
            }
            sleep(500);
        } else {
            console.log("还有下一题");
            return true;
        }
    }
}

export async function nextQuestion(page) {
    await sleep(1000);
    await waitAndClick(page, "div.ETC-left > div.pre-next > span.next-topic");
}

export async function submitTest(page) {
    console.log("提交测试");
    await waitAndClick(page, "div.header-content > div.right-H > span");
}

export async function getCorrectNum(page) {
    console.log("获取分数");
    await page.waitForSelector("div:nth-child(1) > div.line1-count-total-num");
    await page.waitForSelector("div:nth-child(2) > div.line1-count-total-num");
    var total = 0;
    var correct = 0;
    while (true) {
        if (total != 0) {
            break;
        }
        await sleep(500);
        total = parseInt(
            await page.evaluate(() => {
                return document.querySelector(
                    "div:nth-child(1) > div.line1-count-total-num"
                ).innerText;
            })
        );
        correct = parseInt(
            await page.evaluate(() => {
                return document.querySelector(
                    "div:nth-child(2) > div.line1-count-total-num"
                ).innerText;
            })
        );
    }
    console.log(`获取分数完成 ${correct}/${total}`);
    return { total, correct };
}

export * from "./parseTestQuestion/index.js";
