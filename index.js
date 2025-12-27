import puppeteer from "puppeteer";
import { config } from "./config.js";
import {
    pressAnyKeyToContinue,
    sleep,
    waitAndClick,
    beep,
} from "./modules/utils.js";
import {
    login,
    waitForChoosingLesson,
    waitForQuestionBankLoad,
} from "./modules/steps/index.js";
import { doTest } from "./modules/steps/doTest.js";
import chalk from "chalk";

//启动浏览器
const broswer = await puppeteer.launch({
    headless: false,
});
//新建页面
const page = await broswer.newPage();
await page.setViewport({
    width: 0,
    height: 0,
});
page.setDefaultTimeout(60 * 60 * 1000);
//登录
await login(page, config);

//mainProcess
try {
    //等待选择课程
    var lastUrl = null;
    while (true) {
        await waitForChoosingLesson(page, lastUrl);
        lastUrl = page.url();
        var passNum = 0;
        while (true) {
            await waitForChoosingLesson(page);
            lastUrl = page.url();
            var isLoaded = await waitForQuestionBankLoad(page);
            if (!isLoaded) {
                break;
            }
            var { score, allHasAnswer } = await doTest(page);
            if (score.total == score.correct && allHasAnswer) {
                passNum++;
                console.log(chalk.cyan(`本次测试通过${passNum}`));
                if (passNum >= 3) {
                    //等待回到课程页
                    while (true) {
                        if (
                            page.url().indexOf(".zhihuishu.com/learnPage/") !=
                            -1
                        ) {
                            break;
                        }
                        await sleep(500);
                    }
                    break;
                }
            } else {
                console.log(
                    chalk.yellow(
                        `本次测试未通过(${score.correct}/${score.total},${allHasAnswer},${passNum})`
                    )
                );
                passNum = 0;
            }
        }
        console.log("已完成，请切换到下一节课");
        beep();
    }
} catch (e) {
    console.log(e);
    beep();
}
