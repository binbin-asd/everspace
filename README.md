# Everspace · 三个剧情玩法（静态网站）

这是给 GitHub Pages 用的静态网站根目录。

## 内容

- `index.html`：入口页，三个剧情入口
- `winter_pc/`：冬至限定篇（原版剧情）
- `hotpot/`：火锅彩蛋
- `christmas_pc/`：圣诞番外

不包含聊天界面、换装、INS 拍照和 CG 相册。

## 上传到 GitHub Pages

1. 在 GitHub 新建一个公开仓库，例如 `everspace`。
2. 把本目录里的所有内容上传到仓库根目录（不要多套一层 `everspace-web/`）。
3. 打开仓库 `Settings` → `Pages`。
4. 在 `Build and deployment` 里选择：
   - Source：`Deploy from a branch`
   - Branch：`main`
   - Folder：`/ (root)`
5. 点击 Save，等待 1～3 分钟。
6. 页面会给出网址，格式通常是：

   `https://你的GitHub用户名.github.io/everspace/`

## 注意

- 本站约 130MB，包含大量图片和音乐，第一次上传/发布需要等待。
- 如果 GitHub 网页版一次上传文件太多，建议用 GitHub Desktop 或 Git 命令行上传整个目录。
- 公开仓库意味着网站源码和素材对所有人可见。
- 浏览器通常需要点击一次页面后才允许播放 BGM，这是浏览器自动播放策略，不是网站故障。
- 如果以后绑定自己的域名，可在仓库 `Settings` → `Pages` → `Custom domain` 里填写。
