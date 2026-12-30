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
doc('briefing.docx',[('Briefing do site','Preencha com respostas específicas. Se faltar algo, pergunte ao cliente.',bloco(3,'Modelo de briefing')),('Exemplo: Brasa 27','Empresa fictícia usada no curso.',bloco(3,'Briefing da Brasa 27'))])
doc('proposta.docx',[('Proposta de site',SUB,bloco(7,'Modelo de proposta'))])
c=bloco(7,'Contrato simples').split('\n',1)[1].replace('\nAssinaturas','\n \n__________________________________\n[NOME DO CLIENTE], contratante\n__________________________________\n[SEU NOME], contratado')
doc('contrato.docx',[('Contrato de criação de site','Modelo inicial, não substitui a orientação de um advogado. Apague esta linha antes de imprimir.',c)])
w=Workbook();a=w.active;a.title='Contatos';H=['Empresa','Contato','Instagram','O que falta','Data','Situação','Próximo passo'];a.append(H)
for r in [['Burger do Zé (exemplo)','(11) 90000-0000','@exemplo','Sem site','05/01','Viu o exemplo','Ligar no dia 07'],['Lanches Sol (exemplo)','(11) 90000-0000','@exemplo','Site cortado no celular','05/01','Não atendeu','Ligar às 15h do dia 06']]: a.append(r)
for i,l in enumerate([30,20,20,28,12,20,32]): a.column_dimensions['ABCDEFG'[i]].width=l
for x in a[1]: x.font=Font(bold=True,color='FFFFFF');x.fill=PatternFill('solid',fgColor='5B2348');x.alignment=Alignment(vertical='center')
a.row_dimensions[1].height=26;a.freeze_panes='B2';a.auto_filter.ref='A1:G301'
SIT=['Mensagem enviada','Lembrete enviado','Não atendeu','Viu o exemplo','Proposta enviada','Fechou','Sem interesse','Encerrado']
dv=DataValidation(type='list',formula1='"'+','.join(SIT)+'"',allow_blank=True);dv.error='Escolha uma opção da lista';a.add_data_validation(dv);dv.add('F2:F301')
b=w.create_sheet('Resumo');b.append(['Situação','Quantidade'])
for k in SIT: b.append([k,f'=COUNTIF(Contatos!F2:F301,"{k}")'])
b.append(['Total de empresas','=COUNTA(Contatos!A2:A301)'])
for x in b[1]: x.font=Font(bold=True,color='FFFFFF');x.fill=PatternFill('solid',fgColor='5B2348')
b.column_dimensions['A'].width=26;b.column_dimensions['B'].width=14
for x in b[len(SIT)+2]: x.font=Font(bold=True)
w.save('baixar/planilha-contatos.xlsx')
with zipfile.ZipFile('baixar/site-cliente.zip','w',zipfile.ZIP_DEFLATED) as z: z.writestr('site-cliente/SKILL.md',bloco(4,'Regras da skill')+'\n')
F='fotos'
if os.path.isdir(F):
    with zipfile.ZipFile('baixar/fotos-brasa27.zip','w',zipfile.ZIP_STORED) as z:
        for n in sorted(os.listdir(F)): z.write(f'{F}/{n}',f'fotos/{n}')
for n in sorted(os.listdir('baixar')): print(n,os.path.getsize('baixar/'+n)//1024,'KB')
