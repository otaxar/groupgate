import React from 'react';
import { Card, Image, Button, Icon, Modal } from 'semantic-ui-react';
import ModalDelete from './modals/ModalDelete';
import ModalAddRef from './modals/ModalAddRef';
import li_img from '../assets/linkedin.png';
import git_img from '../assets/git3.png';
import stackflow_img from '../assets/stackflow.png';
import hrank_img from '../assets/hrank.png';
import other_img from '../assets/other.png';

const Ref = (props) => {
  // Determine if we should show edit/delete buttons
  const showButtons = props.buttons === true;
  
  return (
    <Card>
      <Card.Content>
        <Image src={selectIcon(props.provider)} size='mini' floated='left' />
        
        {showButtons ? (
          <div style={{float: 'right'}}>
            <ModalAddRef
              udId={props.udId}
              index={props.index}
              provider={props.provider}
              descr={props.descr}
              url={props.url}
              update={props.update}
              editMode={true}
            />
            <ModalDelete
              index={props.index}
              size={'mini'}
              subject={'reference'}
              icon={selectIcon(props.provider)}
              name={props.provider}
              label1={'URL: '}
              item1={props.url}
              recordId={props.recordId}
              delete={props.delete}
            />
          </div>
        ) : (
          <div></div>
        )}
        
        <Card.Header>
          {props.provider}
        </Card.Header>
        {props.descr && <p>{props.descr}</p>}
        <p><a target='_blank' href={'' + props.url}>{props.url} </a></p>
      </Card.Content>
    </Card>
  );
};

function selectIcon(provider) {
  switch(provider) {
    case 'LinkedIn':
      return li_img;
    case 'Git':           
      return git_img;
    case 'StackOverflow': 
      return stackflow_img;
    case 'HackerRank':    
      return hrank_img;
    case 'Other':         
      return other_img;
    default:
      return other_img;
  }
}

export default Ref;