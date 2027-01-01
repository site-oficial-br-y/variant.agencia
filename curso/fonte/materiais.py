# gera os arquivos de baixar a partir dos modelos das próprias aulas
import re,zipfile,os
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.datavalidation import DataValidation
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def bloco(n,t):
    s=open(f'aulas/{n}.md').read();i=s.index('```'+t+'\n')+len(t)+4;return s[i:s.index('\n```',i)]
def doc(nome,partes):
    d=Document();st=d.styles['Normal'];st.font.name='Calibri';st.font.size=Pt(11.5);st.paragraph_format.space_after=Pt(5)
    for s in d.sections: s.left_margin=s.right_margin=Cm(2.4);s.top_margin=s.bottom_margin=Cm(2.2);s.page_width=Cm(21);s.page_height=Cm(29.7)
    for k,(tit,sub,txt) in enumerate(partes):
        if k: d.add_page_break()
        h=d.add_paragraph();r=h.add_run(tit);r.bold=True;r.font.size=Pt(23);r.font.color.rgb=RGBColor(0x5b,0x23,0x48);h.paragraph_format.space_after=Pt(3)
        if sub: q=d.add_paragraph().add_run(sub);q.italic=True;q.font.color.rgb=RGBColor(0x66,0x66,0x66)
        for l in txt.split('\n'):
            if not l.strip(): continue
            if l.isupper() and len(l)<45 and '[' not in l:
                p=d.add_paragraph();r=p.add_run(l.capitalize());r.bold=True;r.font.size=Pt(13);p.paragraph_format.space_before=Pt(11);p.paragraph_format.keep_with_next=True;continue
            p=d.add_paragraph(style='List Bullet' if l.startswith('- ') else None);l=l[2:] if l.startswith('- ') else l
            for x in re.split(r'(\[[^\]]+\])',l):
                r=p.add_run(x)
                if x.startswith('['): r.font.highlight_color=7
            if re.match(r'^[A-ZÀ-Ú][^:.]{2,60}:$',l): p.runs[0].bold=True;p.paragraph_format.space_after=Pt(16)
    d.core_properties.author='Honk Ponk';d.core_properties.title=partes[0][0];d.save('baixar/'+nome)
SUB='Troque os campos destacados e apague esta linha antes de enviar.'
doc('briefing.docx',[('Briefing do site','Preencha com respostas específicas. Se faltar algo, pergunte ao cliente.',bloco(2,'Modelo de briefing')),('Exemplo: Brasa 27','Empresa fictícia usada no curso.',bloco(2,'Briefing da Brasa 27'))])
doc('proposta.docx',[('Proposta de site',SUB,bloco(8,'Modelo de proposta'))])
c=bloco(8,'Contrato simples').split('\n',1)[1].replace('\nAssinaturas','\n \n__________________________________\n[NOME DO CLIENTE], contratante\n__________________________________\n[SEU NOME], contratado')
doc('contrato.docx',[('Contrato de criação de site','Modelo inicial, não substitui a orientação de um advogado. Apague esta linha antes de imprimir.',c)])
w=Workbook();a=w.active;a.title='Contatos';H=['Empresa','Contato','Instagram','O que falta','Detalhe visto','Data','Situação','Próximo passo'];a.append(H)
for r in [['Burger do Zé (exemplo)','(00) 00000-0000','@exemplo','Sem site','Smash duplo publicado ontem','05/01','Viu o exemplo','Ligar no dia 07'],['Lanches Sol (exemplo)','(00) 00000-0000','@exemplo','Site cortado no celular','Reforma da fachada','05/01','Não atendeu','Ligar às 15h do dia 06']]: a.append(r)
for i,l in enumerate([30,20,20,28,32,12,20,32]): a.column_dimensions['ABCDEFGH'[i]].width=l
for x in a[1]: x.font=Font(bold=True,color='FFFFFF');x.fill=PatternFill('solid',fgColor='5B2348');x.alignment=Alignment(vertical='center')
a.row_dimensions[1].height=26;a.freeze_panes='B2';a.auto_filter.ref='A1:H301'
SIT=['Mensagem enviada','Lembrete enviado','Não atendeu','Viu o exemplo','Retornar depois','Proposta enviada','Fechou','Sem interesse','Não quer contato','Encerrado']
dv=DataValidation(type='list',formula1='"'+','.join(SIT)+'"',allow_blank=True);dv.error='Escolha uma opção da lista';a.add_data_validation(dv);dv.add('G2:G301')
b=w.create_sheet('Resumo');b.append(['Situação','Quantidade'])
for k in SIT: b.append([k,f'=COUNTIF(Contatos!G2:G301,"{k}")'])
b.append(['Total de empresas','=COUNTA(Contatos!A2:A301)'])
for x in b[1]: x.font=Font(bold=True,color='FFFFFF');x.fill=PatternFill('solid',fgColor='5B2348')
b.column_dimensions['A'].width=26;b.column_dimensions['B'].width=14
for x in b[len(SIT)+2]: x.font=Font(bold=True)
k=w.create_sheet('Clientes',1);k.append(['Cliente','Site','Valor da criação','Mensalidade','Dia do vencimento','Último mês pago','Alterações no mês (até 3)','Domínio registrado em','Renovação do domínio'])
k.append(['Doce Horta (exemplo)','docehorta.com.br',650,70,10,'03/2027',1,'Nome do cliente','20/01/2028'])
for i,l in enumerate([28,26,18,15,19,18,25,23,22]): k.column_dimensions['ABCDEFGHI'[i]].width=l
for x in k[1]: x.font=Font(bold=True,color='FFFFFF');x.fill=PatternFill('solid',fgColor='5B2348')
for n in range(2,102): k[f'C{n}'].number_format=k[f'D{n}'].number_format='"R$" #,##0.00'
k.freeze_panes='B2'
b.append(['Mensalidades por mês','=SUM(Clientes!D2:D101)']);b[f'B{b.max_row}'].number_format='"R$" #,##0.00'
w.save('baixar/planilha-contatos.xlsx')
F='fotos'
if os.path.isdir(F):
    with zipfile.ZipFile('baixar/fotos-brasa27.zip','w',zipfile.ZIP_STORED) as z:
        for n in sorted(os.listdir(F)): z.write(f'{F}/{n}',f'fotos/{n}')
for n in sorted(os.listdir('baixar')): print(n,os.path.getsize('baixar/'+n)//1024,'KB')
for k in sorted(os.listdir('skills')):
    with zipfile.ZipFile(f'baixar/{k}.zip','w',zipfile.ZIP_DEFLATED) as z:
        for r,_,fs in os.walk('skills/'+k):
            for f in sorted(fs): z.write(f'{r}/{f}',os.path.relpath(f'{r}/{f}','skills'))
# o método é editado em ../metodo/metodo-honk.md
import shutil,subprocess
subprocess.run(['node','pdf-metodo.js'],check=True);shutil.copy('../metodo/metodo-honk.pdf','baixar/metodo-honk.pdf')
shutil.copy('../metodo/metodo-honk.md','baixar/metodo-honk.md')
for p in ('baixar/','../metodo/'):
    with zipfile.ZipFile(p+'metodo-honk.zip','w',zipfile.ZIP_DEFLATED) as z: z.write('../metodo/metodo-honk.md','metodo-honk/SKILL.md')
