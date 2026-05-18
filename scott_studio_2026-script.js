
    // ---------- 树状数据结构 ----------
    let treeData = {
        nodes: {},      // id -> node
        rootIds: []     // 顶层顺序
    };
    let appItems = [];   // { id, title, url, desc, categoryId }
    let currentMode = "browse";
    let selectedCategoryId = null;

    // 主题状态
    let currentTheme = "spring";
    const themeCycle = ["spring", "summer", "autumn", "winter", "evening"];
    const themeLabels = {
        spring: "🌸 春天模式",
        summer: "☀️ 夏天模式",
        autumn: "🍂 秋天模式",
        winter: "❄️ 冬天模式",
        evening: "🌙 晚上模式"
    };
    function updateThemeButton() {
        if (!globalThemeBtn) return;
        globalThemeBtn.innerHTML = themeLabels[currentTheme];
    }

    // DOM 元素
    const treeContainer = document.getElementById("categoryTreeContainer");
    const indexGrid = document.getElementById("indexGrid");
    const treeActionsDiv = document.getElementById("treeHeaderActions");
    const backupBar = document.getElementById("backupBar");
    const exportBtn = document.getElementById("exportBackupBtn");
    const importBtn = document.getElementById("importBackupBtn");
    const globalThemeBtn = document.getElementById("globalThemeToggleBtn");

    // 辅助函数
    function genId() { return Date.now() + '-' + Math.random().toString(36).slice(2, 10); }

    // 默认树状数据 (具有层级)
    function initDefaultTree() {
        const rootDev = { id: genId(), name: "开发工具", icon: "💻", childrenIds: [], parentId: null };
        const rootData = { id: genId(), name: "数据分析", icon: "📊", childrenIds: [], parentId: null };
        const rootWrite = { id: genId(), name: "写作笔记", icon: "📝", childrenIds: [], parentId: null };
        const childGit = { id: genId(), name: "版本控制", icon: "🐙", childrenIds: [], parentId: rootDev.id };
        const childFront = { id: genId(), name: "前端部署", icon: "⚡", childrenIds: [], parentId: rootDev.id };
        
        rootDev.childrenIds = [childGit.id, childFront.id];
        treeData.nodes = {
            [rootDev.id]: rootDev,
            [rootData.id]: rootData,
            [rootWrite.id]: rootWrite,
            [childGit.id]: childGit,
            [childFront.id]: childFront
        };
        treeData.rootIds = [rootDev.id, rootData.id, rootWrite.id];
        
        appItems = [
            { id: genId(), title: "GitHub", url: "https://github.com", desc: "代码仓库与协作", categoryId: childGit.id },
            { id: genId(), title: "GitLab", url: "https://gitlab.com", desc: "DevOps平台", categoryId: childGit.id },
            { id: genId(), title: "Vercel", url: "https://vercel.com", desc: "前端部署平台", categoryId: childFront.id },
            { id: genId(), title: "Obsidian", url: "https://obsidian.md", desc: "知识库核心", categoryId: rootWrite.id },
            { id: genId(), title: "Tableau Public", url: "https://public.tableau.com", desc: "数据可视化", categoryId: rootData.id }
        ];
    }

    // 保存至localStorage (包含主题偏好)
    function saveToLocal() {
        const store = {
            nodes: treeData.nodes,
            rootIds: treeData.rootIds,
            items: appItems,
            theme: currentTheme
        };
        localStorage.setItem("scott_tree_workbench", JSON.stringify(store));
    }

    // 从localStorage加载
    function loadFromLocal() {
        const raw = localStorage.getItem("scott_tree_workbench");
        if (raw) {
            try {
                const data = JSON.parse(raw);
                if (data.nodes && data.rootIds && data.items) {
                    treeData.nodes = data.nodes;
                    treeData.rootIds = data.rootIds;
                    appItems = data.items;
                    if (data.theme && themeCycle.includes(data.theme)) {
                        currentTheme = data.theme;
                    } else if (data.theme === "dark") {
                        currentTheme = "evening";
                    } else {
                        currentTheme = "spring";
                    }
                    document.body.setAttribute("data-theme", currentTheme);
                    updateThemeButton();
                    return;
                }
            } catch(e) { console.warn(e); }
        }
        initDefaultTree();
        currentTheme = "spring";
        document.body.setAttribute("data-theme", "spring");
        updateThemeButton();
    }

    // 切换主题
    function toggleTheme() {
        const idx = themeCycle.indexOf(currentTheme);
        currentTheme = themeCycle[(idx + 1) % themeCycle.length];
        document.body.setAttribute("data-theme", currentTheme);
        updateThemeButton();
        saveToLocal();
        renderTree();
        renderItems();
    }

    // 获取节点路径
    function getNodePath(nodeId) {
        let path = [];
        let curId = nodeId;
        while(curId && treeData.nodes[curId]) {
            path.unshift(treeData.nodes[curId].name);
            curId = treeData.nodes[curId].parentId;
        }
        return path.join(" / ");
    }

    // 渲染树状视图
    function renderTree() {
        const isEdit = currentMode === "edit";
        treeContainer.innerHTML = "";
        if (isEdit) {
            treeActionsDiv.style.display = "flex";
        } else {
            treeActionsDiv.style.display = "none";
        }
        
        function renderNode(nodeId, level = 0) {
            const node = treeData.nodes[nodeId];
            if (!node) return null;
            const li = document.createElement("div");
            li.className = "tree-node-item";
            const contentDiv = document.createElement("div");
            contentDiv.className = `tree-node-content ${selectedCategoryId === nodeId ? 'active-cat' : ''}`;
            contentDiv.style.paddingLeft = `${12 + level * 18}px`;
            
            const hasChildren = node.childrenIds && node.childrenIds.length > 0;
            const toggleSpan = document.createElement("span");
            toggleSpan.className = "tree-toggle";
            if (hasChildren) {
                toggleSpan.textContent = "▶";
                toggleSpan.style.cursor = "pointer";
                toggleSpan.onclick = (e) => {
                    e.stopPropagation();
                    const wrapper = li.querySelector('.children-wrapper');
                    if (wrapper) {
                        const isVisible = wrapper.style.display !== 'none';
                        wrapper.style.display = isVisible ? 'none' : 'block';
                        toggleSpan.textContent = isVisible ? "▶" : "▼";
                    }
                };
            } else {
                toggleSpan.textContent = " ";
            }
            
            const iconSpan = document.createElement("span");
            iconSpan.className = "cat-icon";
            iconSpan.textContent = node.icon || "📁";
            const nameSpan = document.createElement("span");
            nameSpan.className = "cat-name";
            nameSpan.textContent = node.name;
            
            const leftGroup = document.createElement("div");
            leftGroup.style.display = "flex";
            leftGroup.style.alignItems = "center";
            leftGroup.style.gap = "6px";
            leftGroup.style.flex = "1";
            leftGroup.appendChild(iconSpan);
            leftGroup.appendChild(nameSpan);
            
            if (isEdit) {
                // Drag handle
                const dragHandle = document.createElement("span");
                dragHandle.className = "drag-handle";
                dragHandle.textContent = "⋮⋮";
                contentDiv.appendChild(dragHandle);
            }
            contentDiv.appendChild(toggleSpan);
            contentDiv.appendChild(leftGroup);

            if (isEdit) {
                contentDiv.setAttribute("draggable", "true");
                contentDiv.addEventListener("dragstart", (e) => handleTreeDragStart(e, nodeId));
                contentDiv.addEventListener("dragover", (e) => handleTreeDragOver(e, nodeId));
                contentDiv.addEventListener("dragleave", (e) => handleTreeDragLeave(e));
                contentDiv.addEventListener("drop", (e) => handleTreeDrop(e, nodeId));

                const actions = document.createElement("div");
                actions.className = "edit-tree-actions";
                actions.innerHTML = `<span class="edit-node" title="编辑类别">✏️</span><span class="add-child" title="添加子类别">➕</span><span class="del-node" title="删除类别">🗑️</span>`;
                actions.querySelector(".edit-node").onclick = (e) => {
                    e.stopPropagation();
                    editCategoryNode(nodeId);
                };
                actions.querySelector(".add-child").onclick = (e) => {
                    e.stopPropagation();
                    addChildCategory(nodeId);
                };
                actions.querySelector(".del-node").onclick = (e) => {
                    e.stopPropagation();
                    deleteCategoryNode(nodeId);
                };
                contentDiv.appendChild(actions);
            }
            
            contentDiv.onclick = (e) => {
                if (e.target.closest('.edit-tree-actions')) return;
                selectedCategoryId = nodeId;
                renderTree();
                renderItems();
            };
            li.appendChild(contentDiv);
            
            if (hasChildren) {
                const childrenWrapper = document.createElement("div");
                childrenWrapper.className = "children-wrapper";
                childrenWrapper.style.display = "none";
                node.childrenIds.forEach(childId => {
                    const childNode = renderNode(childId, level + 1);
                    if (childNode) childrenWrapper.appendChild(childNode);
                });
                li.appendChild(childrenWrapper);
            }
            return li;
        }
        
        treeData.rootIds.forEach(rootId => {
            const rootEl = renderNode(rootId, 0);
            if (rootEl) treeContainer.appendChild(rootEl);
        });
        if (treeData.rootIds.length === 0 && isEdit) {
            const emptyHint = document.createElement("div");
            emptyHint.textContent = "暂无类别，点击上方按钮新增";
            emptyHint.style.padding = "1rem";
            emptyHint.style.textAlign = "center";
            emptyHint.style.color = "var(--text-muted)";
            treeContainer.appendChild(emptyHint);
        }
    }

    // 树操作
    function addRootCategory() {
        const newName = prompt("输入新类别名称", "新类别");
        if (!newName) return;
        const newId = genId();
        const newIcon = getDefaultIcon(newName);
        const newNode = { id: newId, name: newName.trim(), icon: newIcon, childrenIds: [], parentId: null };
        treeData.nodes[newId] = newNode;
        treeData.rootIds.push(newId);
        renderTree();
        saveToLocal();
    }
    
    function addChildCategory(parentId) {
        const parent = treeData.nodes[parentId];
        if (!parent) return;
        const newName = prompt(`为“${parent.name}”新增子类别`, "子类别");
        if (!newName) return;
        const newId = genId();
        const newIcon = getDefaultIcon(newName);
        const newNode = { id: newId, name: newName.trim(), icon: newIcon, childrenIds: [], parentId: parentId };
        treeData.nodes[newId] = newNode;
        parent.childrenIds.push(newId);
        renderTree();
        saveToLocal();
    }
    
    function editCategoryNode(nodeId) {
        const node = treeData.nodes[nodeId];
        if (!node) return;
        const newName = prompt("编辑类别名称", node.name);
        if (newName && newName.trim() !== "") {
            node.name = newName.trim();
            if (!node.icon) node.icon = getDefaultIcon(node.name);
            renderTree();
            saveToLocal();
        }
    }
    
    function deleteCategoryNode(nodeId) {
        const node = treeData.nodes[nodeId];
        if (!node) return;
        const confirmMsg = `删除类别“${node.name}”及其所有子类别和索引？`;
        if (!confirm(confirmMsg)) return;
        
        function collectIds(id) {
            let ids = [id];
            const n = treeData.nodes[id];
            if (n && n.childrenIds) {
                n.childrenIds.forEach(cid => {
                    ids.push(...collectIds(cid));
                });
            }
            return ids;
        }
        const allIds = collectIds(nodeId);
        appItems = appItems.filter(item => !allIds.includes(item.categoryId));
        if (node.parentId) {
            const parent = treeData.nodes[node.parentId];
            if (parent) parent.childrenIds = parent.childrenIds.filter(cid => cid !== nodeId);
        } else {
            treeData.rootIds = treeData.rootIds.filter(rid => rid !== nodeId);
        }
        allIds.forEach(id => delete treeData.nodes[id]);
        if (selectedCategoryId && allIds.includes(selectedCategoryId)) selectedCategoryId = null;
        renderTree();
        renderItems();
        saveToLocal();
    }
    
    // Drag and drop state
    let draggedTreeNodeId = null;
    let draggedItemId = null;

    // Tree drag-and-drop handlers
    function handleTreeDragStart(e, nodeId) {
        draggedTreeNodeId = nodeId;
        e.currentTarget.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', nodeId);
    }

    function handleTreeDragOver(e, nodeId) {
        e.preventDefault();
        if (!draggedTreeNodeId || draggedTreeNodeId === nodeId) return;
        const node = treeData.nodes[draggedTreeNodeId];
        const targetNode = treeData.nodes[nodeId];
        if (!node || !targetNode || node.parentId !== targetNode.parentId) return;
        e.dataTransfer.dropEffect = 'move';
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.classList.remove('drag-over-before', 'drag-over-after');
        e.currentTarget.classList.add(e.clientY - rect.top < rect.height / 2 ? 'drag-over-before' : 'drag-over-after');
    }

    function handleTreeDragLeave(e) {
        e.currentTarget.classList.remove('drag-over-before', 'drag-over-after');
    }

    function handleTreeDrop(e, nodeId) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over-before', 'drag-over-after');
        if (!draggedTreeNodeId || draggedTreeNodeId === nodeId) return;
        const node = treeData.nodes[draggedTreeNodeId];
        const targetNode = treeData.nodes[nodeId];
        if (!node || !targetNode || node.parentId !== targetNode.parentId) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const position = (e.clientY - rect.top) < rect.height / 2 ? 'before' : 'after';

        const parentId = node.parentId;
        const siblings = parentId ? treeData.nodes[parentId].childrenIds : treeData.rootIds;

        const currentIndex = siblings.indexOf(draggedTreeNodeId);
        if (currentIndex > -1) siblings.splice(currentIndex, 1);

        let targetIndex = siblings.indexOf(nodeId);
        if (position === 'after') targetIndex++;
        siblings.splice(targetIndex, 0, draggedTreeNodeId);

        draggedTreeNodeId = null;
        renderTree();
        saveToLocal();
    }

    // Index drag-and-drop handlers
    function handleItemDragStart(e, itemId) {
        draggedItemId = itemId;
        e.currentTarget.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', itemId);
    }

    function handleItemDragOver(e, itemId) {
        e.preventDefault();
        if (!draggedItemId || draggedItemId === itemId) return;
        e.dataTransfer.dropEffect = 'move';
        e.currentTarget.classList.add('drag-over');
    }

    function handleItemDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    }

    function handleItemDrop(e, targetItemId) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        if (!draggedItemId || draggedItemId === targetItemId) return;

        const draggedIndex = appItems.findIndex(i => i.id === draggedItemId);
        let targetIndex = appItems.findIndex(i => i.id === targetItemId);
        if (draggedIndex === -1 || targetIndex === -1) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const position = (e.clientY - rect.top) < rect.height / 2 ? 'before' : 'after';

        const [item] = appItems.splice(draggedIndex, 1);
        if (draggedIndex < targetIndex) targetIndex--;
        if (position === 'after') targetIndex++;
        appItems.splice(targetIndex, 0, item);

        draggedItemId = null;
        renderItems();
        saveToLocal();
    }

    // Global dragend cleanup
    document.addEventListener('dragend', () => {
        document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));
        document.querySelectorAll('.drag-over, .drag-over-before, .drag-over-after').forEach(el => {
            el.classList.remove('drag-over', 'drag-over-before', 'drag-over-after');
        });
        draggedTreeNodeId = null;
        draggedItemId = null;
    });

    function getDefaultIcon(name) {
        if (name.includes("开发") || name.includes("代码")) return "💻";
        if (name.includes("数据")) return "📊";
        if (name.includes("笔记") || name.includes("写作")) return "📝";
        if (name.includes("设计")) return "🎨";
        if (name.includes("版本")) return "🐙";
        return "📁";
    }
    
    // 渲染右侧卡片
    function renderItems() {
        let filteredItems = [];
        if (selectedCategoryId === null) {
            filteredItems = [...appItems];
        } else {
            function getAllSubIds(catId) {
                let ids = [catId];
                const node = treeData.nodes[catId];
                if (node && node.childrenIds) {
                    node.childrenIds.forEach(child => {
                        ids.push(...getAllSubIds(child));
                    });
                }
                return ids;
            }
            const relatedIds = getAllSubIds(selectedCategoryId);
            filteredItems = appItems.filter(item => relatedIds.includes(item.categoryId));
        }
        
        const isEdit = currentMode === "edit";
        indexGrid.innerHTML = "";
        if (filteredItems.length === 0) {
            if (!isEdit) {
                indexGrid.innerHTML = `<div class="empty-message">📭 当前类别暂无索引，请切换编辑模式添加</div>`;
                return;
            }
        } else {
            filteredItems.forEach(item => {
                const card = createItemCard(item, isEdit);
                indexGrid.appendChild(card);
            });
        }
        if (isEdit) {
            const addCard = createAddCard();
            indexGrid.appendChild(addCard);
        }
    }

    function createItemCard(item, isEdit) {
        const card = document.createElement("div");
        card.className = "bento-card";
        if (!isEdit) {
            card.addEventListener("click", (e) => {
                if (e.target.closest('.edit-controls')) return;
                window.open(item.url, '_blank');
            });
        }
        const titleSpan = document.createElement("div");
        titleSpan.className = "card-title";
        titleSpan.innerText = item.title;
        const descSpan = document.createElement("div");
        descSpan.className = "card-desc";
        descSpan.innerText = item.desc || "无说明";
        const urlHint = document.createElement("div");
        urlHint.className = "card-url-hint";
        urlHint.innerText = item.url.length > 45 ? item.url.slice(0,42)+"..." : item.url;
        const catNode = treeData.nodes[item.categoryId];
        const categoryPath = catNode ? getNodePath(item.categoryId) : "未知类别";
        const pathHint = document.createElement("div");
        pathHint.style.fontSize = "0.65rem";
        pathHint.style.color = "var(--text-muted)";
        pathHint.style.marginTop = "6px";
        pathHint.innerText = `📂 ${categoryPath}`;
        
        card.appendChild(titleSpan);
        card.appendChild(descSpan);
        card.appendChild(urlHint);
        card.appendChild(pathHint);
        
        if (isEdit) {
            card.setAttribute("draggable", "true");
            card.addEventListener("dragstart", (e) => handleItemDragStart(e, item.id));
            card.addEventListener("dragover", (e) => handleItemDragOver(e, item.id));
            card.addEventListener("dragleave", (e) => handleItemDragLeave(e));
            card.addEventListener("drop", (e) => handleItemDrop(e, item.id));

            const controls = document.createElement("div");
            controls.className = "edit-controls";
            controls.innerHTML = `<button class="icon-btn edit-item">✏️ 编辑</button><button class="icon-btn danger">🗑 删除</button>`;
            controls.querySelector(".edit-item").addEventListener("click", (e) => {
                e.stopPropagation();
                openItemDialog(item);
            });
            controls.querySelector(".danger").addEventListener("click", (e) => {
                e.stopPropagation();
                if (confirm(`删除索引“${item.title}”?`)) {
                    appItems = appItems.filter(i => i.id !== item.id);
                    renderItems();
                    saveToLocal();
                }
            });
            card.appendChild(controls);
        }
        return card;
    }
    
    function createAddCard() {
        const addCard = document.createElement("div");
        addCard.className = "bento-card";
        addCard.style.background = "var(--bg-surface)";
        addCard.style.border = "2px dashed var(--border-light)";
        addCard.style.display = "flex";
        addCard.style.alignItems = "center";
        addCard.style.justifyContent = "center";
        addCard.style.cursor = "pointer";
        addCard.innerHTML = `<div style="text-align:center;">➕<br/><span style="font-size:0.8rem;">新建索引</span></div>`;
        addCard.onclick = () => openItemDialog(null);
        return addCard;
    }
    
    function openItemDialog(item = null) {
        const isEdit = !!item;
        const modalDiv = document.createElement("div");
        modalDiv.className = "modal-overlay";
        function getAllCategoriesOptions() {
            let opts = [];
            function traverse(id, prefix = "") {
                const node = treeData.nodes[id];
                if (!node) return;
                const label = prefix + node.name;
                opts.push({value: node.id, label: label});
                if (node.childrenIds) {
                    node.childrenIds.forEach(cid => traverse(cid, prefix + "  └ "));
                }
            }
            treeData.rootIds.forEach(rid => traverse(rid, ""));
            return opts.map(opt => `<option value="${opt.value}" ${(item && item.categoryId === opt.value) ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`).join('');
        }
        modalDiv.innerHTML = `
            <div class="modal-card">
                <h3>${isEdit ? '编辑索引' : '新增索引'}</h3>
                <label>索引名称 *</label>
                <input id="itemTitle" value="${item ? escapeHtml(item.title) : ''}">
                <label>网址 *</label>
                <input id="itemUrl" value="${item ? escapeHtml(item.url) : ''}">
                <label>说明</label>
                <textarea id="itemDesc">${item ? escapeHtml(item.desc||'') : ''}</textarea>
                <label>所属类别 *</label>
                <select id="itemCategory">${getAllCategoriesOptions()}</select>
                <div class="modal-actions"><button class="cancel-btn">取消</button><button class="primary save-btn">保存</button></div>
            </div>
        `;
        document.body.appendChild(modalDiv);
        const close = () => modalDiv.remove();
        modalDiv.querySelector(".cancel-btn").onclick = close;
        modalDiv.querySelector(".save-btn").onclick = () => {
            const title = document.getElementById("itemTitle").value.trim();
            const url = document.getElementById("itemUrl").value.trim();
            const desc = document.getElementById("itemDesc").value;
            const categoryId = document.getElementById("itemCategory").value;
            if (!title || !url) { alert("名称和网址必填"); return; }
            if (!url.startsWith('http')) { alert("网址需http开头"); return; }
            if (!treeData.nodes[categoryId]) { alert("请选择有效类别"); return; }
            if (isEdit) {
                item.title = title; item.url = url; item.desc = desc; item.categoryId = categoryId;
            } else {
                appItems.push({ id: genId(), title, url, desc: desc || "", categoryId });
            }
            saveToLocal();
            renderItems();
            close();
        };
    }
    
    function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, function(m){ if(m==='&') return '&amp;'; if(m==='<') return '&lt;'; if(m==='>') return '&gt;'; return m;});}
    
    // 备份功能
    function exportBackup() {
        const backupData = {
            nodes: treeData.nodes,
            rootIds: treeData.rootIds,
            items: appItems,
            theme: currentTheme,
            exportDate: new Date().toISOString(),
            version: "1.0"
        };
        const dataStr = JSON.stringify(backupData, null, 2);
        const blob = new Blob([dataStr], {type: "application/json"});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `scott_studio_backup_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    function importBackup() {
        if (!confirm("⚠️ 导入备份将会覆盖当前所有类别和索引数据，且无法撤销！\n确定要继续吗？")) {
            return;
        }
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "application/json";
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const imported = JSON.parse(ev.target.result);
                    if (imported.nodes && imported.rootIds && imported.items !== undefined) {
                        treeData.nodes = imported.nodes;
                        treeData.rootIds = imported.rootIds;
                        appItems = imported.items;
                        if (imported.theme && themeCycle.includes(imported.theme)) {
                            currentTheme = imported.theme;
                        } else if (imported.theme === "dark") {
                            currentTheme = "evening";
                        } else {
                            currentTheme = "spring";
                        }
                        document.body.setAttribute("data-theme", currentTheme);
                        updateThemeButton();
                        selectedCategoryId = null;
                        saveToLocal();
                        renderTree();
                        renderItems();
                        alert("✅ 导入成功！页面已刷新数据。");
                    } else {
                        alert("❌ 无效的备份文件：缺少必要字段 (nodes, rootIds, items)");
                    }
                } catch(err) {
                    alert("❌ 解析失败，文件损坏或格式错误");
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }
    
    // 模式切换
    function setMode(mode) {
        currentMode = mode;
        document.body.classList.toggle("edit-mode", mode === "edit");
        const btn = document.getElementById("modeToggleBtn");
        if (btn) {
            btn.innerHTML = mode === "edit" ? "✏️ 编辑模式" : "👀 浏览模式";
        }
        if (mode === "edit") {
            backupBar.classList.add("show");
        } else {
            backupBar.classList.remove("show");
        }
        renderTree();
        renderItems();
    }

    function toggleMode() {
        setMode(currentMode === "edit" ? "browse" : "edit");
    }
    
    function bindGlobalActions() {
        document.getElementById("addRootCatBtn")?.addEventListener("click", () => addRootCategory());

        const modeToggleBtn = document.getElementById("modeToggleBtn");
        if (modeToggleBtn) modeToggleBtn.addEventListener("click", toggleMode);
        if (exportBtn) exportBtn.addEventListener("click", exportBackup);
        if (importBtn) importBtn.addEventListener("click", importBackup);
        if (globalThemeBtn) globalThemeBtn.addEventListener("click", toggleTheme);
    }
    
    loadFromLocal();
    if (!selectedCategoryId && treeData.rootIds.length > 0) {
        selectedCategoryId = treeData.rootIds[0];
    }
    bindGlobalActions();
    setMode("browse");