// ==========================================================================
        // BANCO DE DADOS LOCAL (LocalStorage) com dados iniciais de teste
        // ==========================================================================
        let clientes = JSON.parse(localStorage.getItem('vet_db_clientes')) || [
            { id: 1, nome: "Maria Silva", telefone: "(11) 98765-4321", email: "maria@email.com", cadastro: "01/06/2026" },
            { id: 2, nome: "João Santos", telefone: "(11) 91234-5678", email: "joao@email.com", cadastro: "01/06/2026" }
        ];

        let animais = JSON.parse(localStorage.getItem('vet_db_animais')) || [
            { id: 1, nome: "Thor", especie: "Cão", raca: "Golden Retriever", tutorId: 1, sexo: "Macho", idadePeso: "3 anos / 28kg" },
            { id: 2, nome: "Luna", especie: "Gato", raca: "Siamês", tutorId: 1, sexo: "Fêmea", idadePeso: "2 anos / 4kg" },
            { id: 3, nome: "Paco", especie: "Ave", raca: "Calopsita", tutorId: 2, sexo: "Macho", idadePeso: "1 ano / 90g" }
        ];

        let consultas = JSON.parse(localStorage.getItem('vet_db_consultas')) || [
            { id: 1, animalId: 1, motivo: "Vacinação Anual", data: "2026-06-01", hora: "09:00", veterinario: "Dr. Carlos Melo", status: "Concluído" },
            { id: 2, animalId: 2, motivo: "Exame de Rotina", data: "2026-06-01", hora: "10:30", veterinario: "Dra. Fernanda Lima", status: "Agendado" }
        ];

        let atividades = [ { texto: "Painel VetCare carregado com sucesso.", hora: "Agora" } ];
        let chartInstance = null;

        // ==========================================================================
        // SISTEMA DE NAVEGAÇÃO ENTRE TELAS (ABAS)
        // ==========================================================================
        function navegarPara(idPagina) {
            // Esconde todas as páginas
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
            // Desativa todos os botões do menu lateral
            document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
            
            // Ativa a página desejada
            const paginaAlvo = document.getElementById(idPagina);
            if(paginaAlvo) paginaAlvo.classList.add('active-page');
            
            // Destaca o botão correto no menu lateral
            const menuAlvo = document.getElementById('menu-' + idPagina);
            if(menuAlvo) menuAlvo.classList.add('active');
            
            // Recarrega as tabelas e gráficos da tela ativa
            renderizarTudo();
        }

        function salvarDados() {
            localStorage.setItem('vet_db_clientes', JSON.stringify(clientes));
            localStorage.setItem('vet_db_animais', JSON.stringify(animais));
            localStorage.setItem('vet_db_consultas', JSON.stringify(consultas));
        }

        function renderizarTudo() {
            renderizarDashboard();
            renderizarClientes();
            renderizarAnimais();
            renderizarConsultas();
        }

        // ==========================================================================
        // RENDERIZADOR 1: DASHBOARD & GRÁFICO ATUALIZADO (CÃO, GATO E AVE)
        // ==========================================================================
        function renderizarDashboard() {
            if(document.getElementById('cardClientes')) document.getElementById('cardClientes').textContent = clientes.length;
            if(document.getElementById('cardAnimais')) document.getElementById('cardAnimais').textContent = animais.length;
            if(document.getElementById('cardHoje')) document.getElementById('cardHoje').textContent = consultas.filter(c => c.status === 'Agendado').length;
            if(document.getElementById('cardConcluidas')) document.getElementById('cardConcluidas').textContent = consultas.filter(c => c.status === 'Concluído').length;
            if(document.getElementById('cardPendentes')) document.getElementById('cardPendentes').textContent = consultas.filter(c => c.status === 'Agendado').length;

            const container = document.getElementById('dashboardConsultas');
            if (container) {
                container.innerHTML = '';
                const agendadas = consultas.filter(c => c.status === 'Agendado');
                if(agendadas.length === 0) {
                    container.innerHTML = '<p style="padding: 10px; color: var(--text-muted); font-size: 13px;">Nenhuma consulta pendente para hoje.</p>';
                } else {
                    agendadas.slice(0, 3).forEach(c => {
                        const pet = animais.find(a => a.id == c.animalId) || { nome: "Pet" };
                        container.innerHTML += `
                            <div class="consulta-item-row">
                                <div class="consulta-left"><h4>${pet.nome}</h4><p>${c.motivo}</p></div>
                                <span class="status-badge agendado">${c.hora}</span>
                            </div>`;
                    });
                }
            }

            const logs = document.getElementById('listaAtividades');
            if(logs) logs.innerHTML = atividades.map(a => `<div class="activity-item"><span>🔹 ${a.texto}</span><span class="activity-time">${a.hora}</span></div>`).join('');
            
            renderizarGrafico();
        }

        function renderizarGrafico() {
            const canvas = document.getElementById('graficoEspecies');
            if (!canvas || typeof Chart === 'undefined') return;
            
            // Contagem dinâmica das espécies incluindo as Aves
            const caes = animais.filter(a => a.especie === 'Cão').length;
            const gatos = animais.filter(a => a.especie === 'Gato').length;
            const aves = animais.filter(a => a.especie === 'Ave').length;
            const outros = animais.filter(a => !['Cão', 'Gato', 'Ave'].includes(a.especie)).length;

            try {
                if (chartInstance) chartInstance.destroy();
                chartInstance = new Chart(canvas.getContext('2d'), {
                    type: 'doughnut',
                    data: { 
                        labels: ['Cães', 'Gatos', 'Aves', 'Outros'], 
                        datasets: [{ 
                            data: [caes, gatos, aves, outros], 
                            backgroundColor: ['#3b82f6', '#14b8a6', '#f59e0b', '#94a3b8'], 
                            borderWidth: 0 
                        }] 
                    },
                    options: { plugins: { legend: { display: false } }, cutout: '70%', responsive: true, maintainAspectRatio: false }
                });

                // Montagem da legenda com a linha das Aves adicionada
                document.getElementById('legendEspecies').innerHTML = `
                    <div class="legend-item"><div class="legend-left"><span class="legend-color" style="background:#3b82f6"></span> Cães</div><strong>${caes}</strong></div>
                    <div class="legend-item"><div class="legend-left"><span class="legend-color" style="background:#14b8a6"></span> Gatos</div><strong>${gatos}</strong></div>
                    <div class="legend-item"><div class="legend-left"><span class="legend-color" style="background:#f59e0b"></span> Aves</div><strong>${aves}</strong></div>
                    ${outros > 0 ? `<div class="legend-item"><div class="legend-left"><span class="legend-color" style="background:#94a3b8"></span> Outros</div><strong>${outros}</strong></div>` : ''}
                `;
            } catch(e) { console.error(e); }
        }

        // ==========================================================================
        // RENDERIZADOR 2: GERENCIAMENTO DE TUTORES
        // ==========================================================================
        function abrirModalCliente(id = null) {
            if(id) {
                const c = clientes.find(item => item.id == id);
                document.getElementById('modalClienteTitulo').textContent = "Editar Tutor";
                document.getElementById('clienteId').value = c.id;
                document.getElementById('clienteNome').value = c.nome;
                document.getElementById('clienteTelefone').value = c.telefone;
                document.getElementById('clienteEmail').value = c.email;
            } else {
                document.getElementById('modalClienteTitulo').textContent = "Cadastrar Tutor";
                document.getElementById('formCliente').reset();
                document.getElementById('clienteId').value = "";
            }
            document.getElementById('modalCliente').style.display = 'flex';
        }
        function fecharModalCliente() { document.getElementById('modalCliente').style.display = 'none'; }

        document.getElementById('formCliente').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('clienteId').value;
            const nome = document.getElementById('clienteNome').value;
            const telefone = document.getElementById('clienteTelefone').value;
            const email = document.getElementById('clienteEmail').value;

            if(id) {
                const i = clientes.findIndex(c => c.id == id);
                clientes[i] = { ...clientes[i], nome, telefone, email };
            } else {
                clientes.push({ id: Date.now(), nome, telefone, email, cadastro: "01/06/2026" });
            }
            fecharModalCliente(); salvarDados(); renderizarTudo();
        });

        function excluirCliente(id) {
            if(confirm("Deseja remover este tutor e seus vínculos?")) { 
                clientes = clientes.filter(c => c.id != id); 
                salvarDados(); 
                renderizarTudo(); 
            }
        }

        function renderizarClientes() {
            const tbody = document.getElementById('tabelaClientes');
            if(!tbody) return; tbody.innerHTML = '';
            const termo = document.getElementById('buscaClientes').value.toLowerCase();

            clientes.filter(c => c.nome.toLowerCase().includes(termo)).forEach(c => {
                const total = animais.filter(a => a.tutorId == c.id).length;
                tbody.innerHTML += `<tr><td><strong>${c.nome}</strong></td><td>${c.telefone}</td><td>${c.email}</td><td><span class="badge-count">${total} Pet(s)</span></td><td>${c.cadastro}</td><td class="text-right"><button class="btn-action-edit" onclick="abrirModalCliente(${c.id})">Editar</button><button class="btn-action-delete" onclick="excluirCliente(${c.id})">Excluir</button></td></tr>`;
            });
        }

        // ==========================================================================
        // RENDERIZADOR 3: GERENCIAMENTO DE PACIENTES
        // ==========================================================================
        function abrirModalAnimal(id = null) {
            const sel = document.getElementById('animalTutor');
            if(sel) sel.innerHTML = clientes.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
            
            if(id) {
                const a = animais.find(item => item.id == id);
                document.getElementById('animalId').value = a.id;
                document.getElementById('animalNome').value = a.nome;
                document.getElementById('animalEspecie').value = a.especie;
                document.getElementById('animalRaca').value = a.raca;
                document.getElementById('animalTutor').value = a.tutorId;
                document.getElementById('animalSexo').value = a.sexo;
                document.getElementById('animalIdadePeso').value = a.idadePeso;
            } else {
                document.getElementById('formAnimal').reset();
                document.getElementById('animalId').value = "";
            }
            document.getElementById('modalAnimal').style.display = 'flex';
        }
        function fecharModalAnimal() { document.getElementById('modalAnimal').style.display = 'none'; }

        document.getElementById('formAnimal').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('animalId').value;
            const nome = document.getElementById('animalNome').value;
            const especie = document.getElementById('animalEspecie').value;
            const raca = document.getElementById('animalRaca').value;
            const tutorId = document.getElementById('animalTutor').value;
            const sexo = document.getElementById('animalSexo').value;
            const idadePeso = document.getElementById('animalIdadePeso').value;

            if(id) {
                const i = animais.findIndex(a => a.id == id);
                animais[i] = { ...animais[i], nome, especie, raca, tutorId, sexo, idadePeso };
            } else {
                animais.push({ id: Date.now(), nome, especie, raca, tutorId, sexo, idadePeso });
            }
            fecharModalAnimal(); salvarDados(); renderizarTudo();
        });

        function excluirAnimal(id) {
            if(confirm("Remover prontuário do paciente?")) { 
                animais = animais.filter(a => a.id != id); 
                salvarDados(); 
                renderizarTudo(); 
            }
        }

        function renderizarAnimais() {
            const tbody = document.getElementById('tabelaAnimais');
            if(!tbody) return; tbody.innerHTML = '';
            const termo = document.getElementById('buscaAnimais').value.toLowerCase();

            animais.filter(a => a.nome.toLowerCase().includes(termo) || a.raca.toLowerCase().includes(termo)).forEach(a => {
                const tutor = clientes.find(c => c.id == a.tutorId) || { nome: "Não Informado" };
                tbody.innerHTML += `<tr><td><strong>${a.nome}</strong></td><td>${a.especie}</td><td>${a.raca}</td><td>${tutor.nome}</td><td>${a.sexo}</td><td>${a.idadePeso}</td><td class="text-right"><button class="btn-action-edit" onclick="abrirModalAnimal(${a.id})">Editar</button><button class="btn-action-delete" onclick="excluirAnimal(${a.id})">Excluir</button></td></tr>`;
            });
        }

        // ==========================================================================
        // RENDERIZADOR 4: AGENDA DE CONSULTAS
        // ==========================================================================
        function abrirModalConsulta(id = null) {
            const sel = document.getElementById('consultaAnimal');
            if(sel) sel.innerHTML = animais.map(a => `<option value="${a.id}">${a.nome}</option>`).join('');
            
            if(id) {
                const c = consultas.find(item => item.id == id);
                document.getElementById('consultaId').value = c.id;
                document.getElementById('consultaAnimal').value = c.animalId;
                document.getElementById('consultaMotivo').value = c.motivo;
                document.getElementById('consultaData').value = c.data;
                document.getElementById('consultaHora').value = c.hora;
                document.getElementById('consultaVeterinario').value = c.veterinario;
                document.getElementById('consultaStatus').value = c.status;
            } else {
                document.getElementById('formConsulta').reset();
                document.getElementById('consultaId').value = "";
            }
            document.getElementById('modalConsulta').style.display = 'flex';
        }
        function fecharModalConsulta() { document.getElementById('modalConsulta').style.display = 'none'; }

        document.getElementById('formConsulta').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('consultaId').value;
            const animalId = document.getElementById('consultaAnimal').value;
            const motivo = document.getElementById('consultaMotivo').value;
            const data = document.getElementById('consultaData').value;
            const hora = document.getElementById('consultaHora').value;
            const veterinario = document.getElementById('consultaVeterinario').value;
            const status = document.getElementById('consultaStatus').value;

            if(id) {
                const i = consultas.findIndex(c => c.id == id);
                consultas[i] = { ...consultas[i], animalId, motivo, data, hora, veterinario, status };
            } else {
                consultas.push({ id: Date.now(), animalId, motivo, data, hora, veterinario, status });
            }
            fecharModalConsulta(); salvarDados(); renderizarTudo();
        });

        function excluirConsulta(id) {
            if(confirm("Cancelar este agendamento?")) { 
                consultas = consultas.filter(c => c.id != id); 
                salvarDados(); 
                renderizarTudo(); 
            }
        }

        function renderizarConsultas() {
            const tbody = document.getElementById('tabelaConsultas');
            if(!tbody) return; tbody.innerHTML = '';
            const filtro = document.getElementById('filtroStatus').value;

            consultas.filter(c => filtro === "Todos" || c.status === filtro).forEach(c => {
                const pet = animais.find(a => a.id == c.animalId) || { nome: "Removido", tutorId: null };
                const tutor = clientes.find(cl => cl.id == pet.tutorId) || { nome: "-" };
                const badge = c.status === 'Concluído' ? 'concluido' : 'agendado';
                const dataF = c.data.split('-').reverse().join('/');

                tbody.innerHTML += `<tr><td><strong>${pet.nome}</strong></td><td>${tutor.nome}</td><td>${c.motivo}</td><td>${dataF} às ${c.hora}</td><td>${c.veterinario}</td><td><span class="status-badge ${badge}">${c.status}</span></td><td class="text-right"><button class="btn-action-edit" onclick="abrirModalConsulta(${c.id})">Editar</button><button class="btn-action-delete" onclick="excluirConsulta(${c.id})">Excluir</button></td></tr>`;
            });
        }

        // Eventos de escuta para os campos de busca e filtros
        document.getElementById('buscaClientes').addEventListener('input', renderizarClientes);
        document.getElementById('buscaAnimais').addEventListener('input', renderizarAnimais);
        document.getElementById('filtroStatus').addEventListener('change', renderizarConsultas);

        // Inicialização global quando a página termina de carregar
        window.onload = renderizarTudo;