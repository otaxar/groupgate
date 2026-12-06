import React, { Component } from 'react';
import { Card } from "semantic-ui-react";
import Ref from './Ref';
import ModalAddRef from './modals/ModalAddRef';
import axiosInstance from '../lib/axiosInstance';

class RefList extends Component{
  constructor(props){
    super(props)
    this.state ={
        udId: this.props.udId,
        refs: []
    }

    this.add = this.add.bind(this);
    this.delete = this.delete.bind(this);
    this.edit = this.edit.bind(this);
    this.eachRef = this.eachRef.bind(this);
  }

  componentDidMount(){
    if(this.props.udId)
      axiosInstance.get('/userdetails/' + this.props.udId + '/refsActive')
        .then( response => this.setState({ refs: response.data }) )
        .catch( (error) => console.log('Cannot get refs: ', error.response) );
  }

  add( data ){
    let payload = { provider: data.provider, url: data.url }
    axiosInstance.post('/userdetails/' + this.props.udId + '/refsActive', payload)
      .then((response) => {
        this.setState({ refs: [...this.state.refs, response.data] });
      })
      .catch((error) => console.log('Cannot create: ', error.response));
  }

  delete( id ){
    axiosInstance.delete('/userdetails/' + this.props.udId + '/refsActive/' + id)
      .then(() => {
        this.setState(
          prevState => ({ refs: prevState.refs.filter( ref => ref.id !== id ) })
        );
      })
      .catch((error) => console.log('Delete error: ', error.response));
  }

  edit( id, payload ){
    // Use top-level /refs/:id endpoint (PATCH for partial update)
    axiosInstance.patch('/refs/' + id, payload)
      .then((response) => {
        this.setState({
          refs: this.state.refs.map(ref => ref.id === id ? response.data : ref)
        });
      })
      .catch((error) => console.log('Cannot update: ', error.response));
  }

  eachRef(ref, i) {
    return (
      <Ref key={i}
        index={ref.id}
        udId={this.props.udId}
        provider={ref.provider}
        url={ref.url}
        recordId={ref.id}
        edit={this.props.edit}
        delete={this.delete}
        update={this.edit}
      />
    )
  }

  render() {
    const { refs } = this.state
    return(
      <div>
        { this.props.edit ? <ModalAddRef add={this.add} /> : <div></div>
        }
        <br/>
        <Card.Group itemsPerRow='2'>
          { refs.map(this.eachRef) }
        </Card.Group>
      </div>
    )
  }
}

export default RefList;